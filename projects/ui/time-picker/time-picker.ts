import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from 'pi/icon';
import { PiOverlayService } from 'pi/internal/overlay';

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
    sm: 'h-8 text-xs',
    md: 'h-9 text-[13px]',
    lg: 'h-10 text-sm',
};

const ALLOWED_NAV_KEYS = new Set([
    'Backspace',
    'Delete',
    'Tab',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
]);

function pad2(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

function clampNumber(n: number, min: number, max: number): number {
    return Math.min(Math.max(n, min), max);
}

function rangeStrings(count: number, start = 0): readonly string[] {
    return Array.from({ length: count }, (_, i) => pad2(i + start));
}

const MINUTES_60 = rangeStrings(60);
const HOURS_24 = rangeStrings(24);
const HOURS_12 = rangeStrings(12, 1);

@Component({
    selector: 'pi-time-picker',
    imports: [IconComponent],
    templateUrl: './time-picker.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiTimePicker),
            multi: true,
        },
    ],
    host: {
        class: 'inline-block w-full max-w-xs',
    },
})
export class PiTimePicker implements ControlValueAccessor {
    private readonly _overlay = inject(PiOverlayService);

    readonly value = model<string | null>(null);
    readonly placeholder = input<string>('Select time');
    readonly use12Hours = input(false, { transform: booleanAttribute });
    readonly allowInput = input(true, { transform: booleanAttribute });
    readonly size = input<'sm' | 'md' | 'lg'>('lg');
    readonly disabled = input(false, { transform: booleanAttribute });

    protected readonly open = signal(false);
    protected readonly focused = signal(false);
    protected readonly inputText = signal('');
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);
    private _hasExplicitWrite = false;

    protected readonly draftHour = signal('09');
    protected readonly draftMinute = signal('00');
    protected readonly draftSecond = signal('00');
    protected readonly draftMeridiem = signal<'AM' | 'PM'>('AM');

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly inputRef = viewChild<ElementRef<HTMLInputElement>>('inputRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');
    protected readonly hourColRef = viewChild<ElementRef<HTMLElement>>('hourColRef');
    protected readonly minuteColRef = viewChild<ElementRef<HTMLElement>>('minuteColRef');
    protected readonly secondColRef = viewChild<ElementRef<HTMLElement>>('secondColRef');
    protected readonly meridiemColRef = viewChild<ElementRef<HTMLElement>>('meridiemColRef');

    protected readonly minutes = MINUTES_60;
    protected readonly seconds = MINUTES_60;
    protected readonly hours = computed(() => (this.use12Hours() ? HOURS_12 : HOURS_24));
    protected readonly meridiemOptions = ['AM', 'PM'] as const;

    private _onChange: (value: string | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        // Default to now (ISO 8601) after hydration if no value was provided
        afterNextRender(() => {
            if (!this._hasExplicitWrite && this.value() === null) {
                const nowIso = new Date().toISOString();
                this.value.set(nowIso);
                this._onChange(nowIso);
            }
        });

        // Sync inputText & draft segments when external value() changes while not typing
        effect(() => {
            const val = this.value();
            const parsedDate = this._parseToDate(val);
            if (!this.focused()) {
                this.inputText.set(parsedDate ? this._formatDateForDisplay(parsedDate) : '');
            }
            if (parsedDate) {
                this._syncDraftFromDate(parsedDate);
            }
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const parsedDate = this._parseToDate(this.value());
            if (parsedDate) {
                this._syncDraftFromDate(parsedDate);
            }

            const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
            this.coords.set({
                top: pos.top,
                left: pos.left,
                transformOrigin: pos.transformOrigin,
            });

            if (this._overlay.isBrowser) {
                requestAnimationFrame(() => {
                    this._scrollAllColumns('instant');
                });
            }

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());

    protected readonly triggerClasses = computed(() => {
        const sizeCls = SIZE_CLASSES[this.size()];
        const base = `flex w-full items-center justify-between gap-2 rounded-pi-md border px-3 transition-all duration-150 ${sizeCls}`;
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        const cursor = this.allowInput() ? '' : 'cursor-pointer';
        return this.open() || this.focused()
            ? `${base} ${cursor} border-pi-primary bg-pi-surface ring-2 ring-pi-primary/20`
            : `${base} ${cursor} border-pi-border-strong bg-pi-surface hover:border-pi-border-hover`;
    });

    protected readonly inputClasses = computed(() => {
        const base = 'w-full min-w-0 flex-1 bg-transparent font-mono outline-none';
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed text-pi-text-disabled placeholder:text-pi-text-disabled`;
        }
        const mode = this.allowInput() ? '' : 'cursor-pointer select-none caret-transparent';
        return `${base} ${mode} text-pi-text placeholder:text-pi-text-muted`;
    });

    protected toggle(): void {
        if (this.isDisabled()) return;
        this.open.update((v) => !v);
    }

    protected onTriggerInputClick(): void {
        if (this.isDisabled()) return;
        if (!this.allowInput()) {
            this.open.update((v) => !v);
        } else if (!this.open()) {
            this.open.set(true);
        }
    }

    protected onInputFocus(): void {
        if (!this.allowInput()) return;
        this.focused.set(true);
    }

    protected onInputBlur(): void {
        if (!this.allowInput()) return;
        this.focused.set(false);
        this._commitInputText();
        this._onTouched();
    }

    protected onInputKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled() || !this.allowInput()) return;

        if (event.key === 'Escape') {
            const d = this._parseToDate(this.value());
            this.inputText.set(d ? this._formatDateForDisplay(d) : '');
            this.open.set(false);
            return;
        }

        if (event.key === 'Enter') {
            event.preventDefault();
            this._commitInputText();
            this.open.set(false);
            return;
        }

        if (event.key === 'ArrowDown' && !this.open()) {
            event.preventDefault();
            this.open.set(true);
            return;
        }

        if (event.key === 'Backspace') {
            const inputEl = event.target as HTMLInputElement;
            const start = inputEl.selectionStart ?? 0;
            const end = inputEl.selectionEnd ?? 0;
            if (start === end && start > 1 && inputEl.value[start - 1] === ':') {
                event.preventDefault();
                const nextVal = inputEl.value.slice(0, start - 2) + inputEl.value.slice(start);
                inputEl.value = nextVal;
                this._applyMaskedInput(inputEl, nextVal);
            }
            return;
        }

        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (ALLOWED_NAV_KEYS.has(event.key)) return;
        if (/^\d$/.test(event.key)) return;
        if (this.use12Hours() && /^[aApPmM ]$/.test(event.key)) return;

        event.preventDefault();
    }

    protected onTimeInput(event: Event): void {
        if (this.isDisabled() || !this.allowInput()) return;
        const inputEl = event.target as HTMLInputElement;
        this._applyMaskedInput(inputEl, inputEl.value);
    }

    protected selectHour(h: string): void {
        this.draftHour.set(h);
        this._scrollColumnToSelected(this.hourColRef()?.nativeElement, h, 'smooth');
    }

    protected selectMinute(m: string): void {
        this.draftMinute.set(m);
        this._scrollColumnToSelected(this.minuteColRef()?.nativeElement, m, 'smooth');
    }

    protected selectSecond(s: string): void {
        this.draftSecond.set(s);
        this._scrollColumnToSelected(this.secondColRef()?.nativeElement, s, 'smooth');
    }

    protected selectMeridiem(ap: 'AM' | 'PM'): void {
        this.draftMeridiem.set(ap);
        this._scrollColumnToSelected(this.meridiemColRef()?.nativeElement, ap, 'smooth');
    }

    protected setNow(): void {
        const now = new Date();
        this._syncDraftFromDate(now);
        this._scrollAllColumns('smooth');
        const iso = now.toISOString();
        this.value.set(iso);
        this.inputText.set(this._formatDateForDisplay(now));
        this._onChange(iso);
        this._onTouched();
        this.open.set(false);
    }

    protected confirm(): void {
        const base = this._parseToDate(this.value()) ?? new Date();
        const next = new Date(base.getTime());
        const h24 = this._draftTo24Hour();
        next.setHours(
            h24,
            Number.parseInt(this.draftMinute(), 10),
            Number.parseInt(this.draftSecond(), 10),
            0
        );

        const iso = next.toISOString();
        this.value.set(iso);
        this.inputText.set(this._formatDateForDisplay(next));
        this._onChange(iso);
        this._onTouched();
        this.open.set(false);
    }

    writeValue(value: string | null): void {
        this._hasExplicitWrite = true;
        this.value.set(value);
        const parsed = this._parseToDate(value);
        this.inputText.set(parsed ? this._formatDateForDisplay(parsed) : '');
        if (parsed) {
            this._syncDraftFromDate(parsed);
        }
    }

    registerOnChange(fn: (value: string | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    private _draftTo24Hour(): number {
        const raw = Number.parseInt(this.draftHour(), 10);
        if (!this.use12Hours()) {
            return clampNumber(raw, 0, 23);
        }
        const h12 = clampNumber(raw, 1, 12) % 12;
        return this.draftMeridiem() === 'PM' ? h12 + 12 : h12;
    }

    private _parseToDate(raw: string | null): Date | null {
        if (!raw) return null;
        const trimmed = raw.trim();
        if (!trimmed) return null;

        // Graceful support for legacy HH:mm:ss / hh:mm:ss AM|PM strings
        const timeMatch = trimmed.match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?(?:\s*(AM|PM))?$/i);
        if (timeMatch) {
            const now = new Date();
            let h = Number.parseInt(timeMatch[1], 10);
            const m = clampNumber(Number.parseInt(timeMatch[2], 10), 0, 59);
            const s = timeMatch[3] ? clampNumber(Number.parseInt(timeMatch[3], 10), 0, 59) : 0;
            if (timeMatch[4]) {
                const isPm = timeMatch[4].toUpperCase() === 'PM';
                h = (clampNumber(h, 1, 12) % 12) + (isPm ? 12 : 0);
            } else {
                h = clampNumber(h, 0, 23);
            }
            now.setHours(h, m, s, 0);
            return now;
        }

        const parsed = new Date(trimmed);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }

    private _formatDateForDisplay(d: Date): string {
        const h = d.getHours();
        const m = d.getMinutes();
        const s = d.getSeconds();
        if (this.use12Hours()) {
            const meridiem = h >= 12 ? 'PM' : 'AM';
            const h12 = h % 12 || 12;
            return `${pad2(h12)}:${pad2(m)}:${pad2(s)} ${meridiem}`;
        }
        return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
    }

    private _syncDraftFromDate(d: Date): void {
        const h = d.getHours();
        const m = d.getMinutes();
        const s = d.getSeconds();
        if (this.use12Hours()) {
            this.draftMeridiem.set(h >= 12 ? 'PM' : 'AM');
            this.draftHour.set(pad2(h % 12 || 12));
        } else {
            this.draftHour.set(pad2(h));
        }
        this.draftMinute.set(pad2(m));
        this.draftSecond.set(pad2(s));
    }

    private _applyMaskedInput(inputEl: HTMLInputElement, raw: string): void {
        const is12h = this.use12Hours();
        const digits = raw.replace(/\D+/g, '').slice(0, 6);
        let meridiemMatch = '';
        if (is12h) {
            const m = raw.match(/[aApP][mM]?/);
            if (m) {
                meridiemMatch = m[0].toUpperCase().startsWith('P') ? 'PM' : 'AM';
            }
        }

        let masked = '';
        if (digits.length === 0) {
            masked = '';
        } else if (digits.length === 1) {
            masked = digits;
        } else if (digits.length === 2) {
            masked = `${digits}:`;
        } else if (digits.length === 3) {
            masked = `${digits.slice(0, 2)}:${digits[2]}`;
        } else if (digits.length === 4) {
            masked = `${digits.slice(0, 2)}:${digits.slice(2, 4)}:`;
        } else if (digits.length === 5) {
            masked = `${digits.slice(0, 2)}:${digits.slice(2, 4)}:${digits[4]}`;
        } else {
            masked = `${digits.slice(0, 2)}:${digits.slice(2, 4)}:${digits.slice(4, 6)}`;
            if (is12h && meridiemMatch) {
                masked += ` ${meridiemMatch}`;
            } else if (is12h && raw.endsWith(' ')) {
                masked += ' ';
            }
        }

        if (inputEl.value !== masked) {
            inputEl.value = masked;
        }
        this.inputText.set(masked);

        if (digits.length >= 2) {
            const hNum = Number.parseInt(digits.slice(0, 2), 10);
            const clampedH = is12h ? clampNumber(hNum, 1, 12) : clampNumber(hNum, 0, 23);
            this.draftHour.set(pad2(clampedH));
        }
        if (digits.length >= 4) {
            const mNum = clampNumber(Number.parseInt(digits.slice(2, 4), 10), 0, 59);
            this.draftMinute.set(pad2(mNum));
        }
        if (digits.length === 6) {
            const sNum = clampNumber(Number.parseInt(digits.slice(4, 6), 10), 0, 59);
            this.draftSecond.set(pad2(sNum));
        }
        if (is12h && meridiemMatch) {
            this.draftMeridiem.set(meridiemMatch as 'AM' | 'PM');
        }

        if (this.open() && digits.length >= 2) {
            this._scrollAllColumns('smooth');
        }
    }

    private _commitInputText(): void {
        const raw = this.inputText().trim();
        if (!raw) {
            this.value.set(null);
            this.inputText.set('');
            this._onChange(null);
            return;
        }

        const is12h = this.use12Hours();
        const digits = raw.replace(/\D+/g, '');
        if (digits.length === 0) {
            const prev = this._parseToDate(this.value());
            this.inputText.set(prev ? this._formatDateForDisplay(prev) : '');
            return;
        }

        const rawHour = Number.parseInt(digits.slice(0, 2), 10);
        const rawMin = digits.length > 2 ? Number.parseInt(digits.slice(2, 4).padEnd(2, '0'), 10) : 0;
        const rawSec = digits.length > 4 ? Number.parseInt(digits.slice(4, 6).padEnd(2, '0'), 10) : 0;

        if (Number.isNaN(rawHour) || Number.isNaN(rawMin) || Number.isNaN(rawSec)) {
            const prev = this._parseToDate(this.value());
            this.inputText.set(prev ? this._formatDateForDisplay(prev) : '');
            return;
        }

        const clampedHour = is12h ? clampNumber(rawHour, 1, 12) : clampNumber(rawHour, 0, 23);
        const clampedMin = clampNumber(rawMin, 0, 59);
        const clampedSec = clampNumber(rawSec, 0, 59);

        let meridiem = this.draftMeridiem();
        if (is12h) {
            const m = raw.match(/[aApP][mM]?/);
            if (m) {
                meridiem = m[0].toUpperCase().startsWith('P') ? 'PM' : 'AM';
            }
            this.draftMeridiem.set(meridiem);
        }

        this.draftHour.set(pad2(clampedHour));
        this.draftMinute.set(pad2(clampedMin));
        this.draftSecond.set(pad2(clampedSec));

        const base = this._parseToDate(this.value()) ?? new Date();
        const next = new Date(base.getTime());
        next.setHours(this._draftTo24Hour(), clampedMin, clampedSec, 0);

        const iso = next.toISOString();
        this.value.set(iso);
        this.inputText.set(this._formatDateForDisplay(next));
        this._onChange(iso);
    }

    private _scrollAllColumns(behavior: ScrollBehavior): void {
        if (!this._overlay.isBrowser) return;
        this._scrollColumnToSelected(this.hourColRef()?.nativeElement, this.draftHour(), behavior);
        this._scrollColumnToSelected(this.minuteColRef()?.nativeElement, this.draftMinute(), behavior);
        this._scrollColumnToSelected(this.secondColRef()?.nativeElement, this.draftSecond(), behavior);
        if (this.use12Hours()) {
            this._scrollColumnToSelected(
                this.meridiemColRef()?.nativeElement,
                this.draftMeridiem(),
                behavior
            );
        }
    }

    private _scrollColumnToSelected(
        colEl: HTMLElement | undefined,
        selectedValue: string,
        behavior: ScrollBehavior
    ): void {
        if (!colEl) return;
        const btn = colEl.querySelector<HTMLElement>(`[data-time-value="${selectedValue}"]`);
        if (!btn) return;
        const targetTop = btn.offsetTop - colEl.clientHeight / 2 + btn.offsetHeight / 2;
        colEl.scrollTo({ top: Math.max(0, targetTop), behavior });
    }
}
