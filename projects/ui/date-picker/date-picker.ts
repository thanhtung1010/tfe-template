import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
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
import { IPiDateRange, PI_DATE_PICKER_MODE, PI_DATE_PICKER_SIZE } from './date-picker.types';

const SIZE_CLASSES: Record<PI_DATE_PICKER_SIZE, string> = {
    sm: 'h-8 text-xs',
    md: 'h-9 text-[13px]',
    lg: 'h-10 text-sm',
};

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const SHORT_MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

function pad2(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

function formatYmd(y: number, m: number, d: number): string {
    return `${y}-${pad2(m + 1)}-${pad2(d)}`;
}

function formatDateWithPattern(d: Date, pattern: string): string {
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();
    return pattern.replace(/YYYY|YY|MMM|MM|M|DD|D/g, (token) => {
        switch (token) {
            case 'YYYY':
                return String(year);
            case 'YY':
                return String(year).slice(-2);
            case 'MMM':
                return SHORT_MONTHS[month];
            case 'MM':
                return pad2(month + 1);
            case 'M':
                return String(month + 1);
            case 'DD':
                return pad2(day);
            case 'D':
                return String(day);
            default:
                return token;
        }
    });
}

function parseToDate(raw: string | null | undefined, formatPattern?: string): Date | null {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    if (formatPattern === 'DD/MM/YYYY') {
        const m = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (m) {
            const d = Number.parseInt(m[1], 10);
            const mo = Number.parseInt(m[2], 10) - 1;
            const y = Number.parseInt(m[3], 10);
            const date = new Date(y, mo, d);
            if (date.getFullYear() === y && date.getMonth() === mo && date.getDate() === d) {
                return date;
            }
            return null;
        }
    }

    const ymdMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (ymdMatch) {
        const y = Number.parseInt(ymdMatch[1], 10);
        const m = Number.parseInt(ymdMatch[2], 10) - 1;
        const d = Number.parseInt(ymdMatch[3], 10);
        const date = new Date(y, m, d);
        if (date.getFullYear() === y && date.getMonth() === m && date.getDate() === d) {
            return date;
        }
        return null;
    }
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toLocalYmd(raw: string | null | undefined, formatPattern?: string): string | null {
    const d = parseToDate(raw, formatPattern);
    return d ? formatYmd(d.getFullYear(), d.getMonth(), d.getDate()) : null;
}

function formatDisplayFromRaw(raw: string | null | undefined, pattern: string): string {
    const d = parseToDate(raw);
    return d ? formatDateWithPattern(d, pattern) : '';
}

function buildIsoFromYmd(ymd: string, existingRaw: string | null | undefined): string {
    const [yStr, mStr, dStr] = ymd.split('-');
    const y = Number.parseInt(yStr, 10);
    const m = Number.parseInt(mStr, 10) - 1;
    const d = Number.parseInt(dStr, 10);
    const existing = parseToDate(existingRaw);
    if (existing) {
        const next = new Date(
            y,
            m,
            d,
            existing.getHours(),
            existing.getMinutes(),
            existing.getSeconds(),
            existing.getMilliseconds()
        );
        return next.toISOString();
    }
    return new Date(y, m, d).toISOString();
}

@Component({
    selector: 'pi-date-picker',
    imports: [IconComponent],
    templateUrl: './date-picker.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiDatePicker),
            multi: true,
        },
    ],
    host: {
        class: 'inline-block w-full max-w-xs',
    },
})
export class PiDatePicker implements ControlValueAccessor {
    private readonly _overlay = inject(PiOverlayService);

    readonly mode = input<PI_DATE_PICKER_MODE>('single');
    readonly value = model<string | IPiDateRange | null>(null);
    readonly placeholder = input<string>('Select date');
    readonly format = input<string>('YYYY-MM-DD');
    readonly allowInput = input(true, { transform: booleanAttribute });
    readonly size = input<PI_DATE_PICKER_SIZE>('lg');
    readonly disabled = input(false, { transform: booleanAttribute });

    protected readonly weekdays = WEEKDAYS;
    protected readonly open = signal(false);
    protected readonly focused = signal(false);
    protected readonly inputText = signal('');
    protected readonly coords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });
    private readonly _cvaDisabled = signal(false);

    private readonly _now = new Date();
    protected readonly viewYear = signal(this._now.getFullYear());
    protected readonly viewMonth = signal(this._now.getMonth());
    protected readonly todayIso = formatYmd(
        this._now.getFullYear(),
        this._now.getMonth(),
        this._now.getDate()
    );

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string | IPiDateRange | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        effect(() => {
            const text = this.displayText();
            if (!this.focused()) {
                this.inputText.set(text);
            }
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            this._syncCalendarViewFromValue();

            const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
            this.coords.set({
                top: pos.top,
                left: pos.left,
                transformOrigin: pos.transformOrigin,
            });

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isEditableInput = computed(
        () => this.allowInput() && this.mode() === 'single'
    );
    protected readonly monthLabel = computed(() => `${MONTHS[this.viewMonth()]} ${this.viewYear()}`);

    protected readonly displayText = computed(() => {
        const v = this.value();
        const pattern = this.format();
        if (!v) return '';
        if (typeof v === 'string') return formatDisplayFromRaw(v, pattern);
        const startText = formatDisplayFromRaw(v.start, pattern);
        const endText = formatDisplayFromRaw(v.end, pattern);
        if (startText && endText) return `${startText} → ${endText}`;
        return startText;
    });

    protected readonly triggerClasses = computed(() => {
        const sizeCls = SIZE_CLASSES[this.size()];
        const base = `flex w-full items-center justify-between gap-2 rounded-pi-md border px-3 transition-all duration-150 ${sizeCls}`;
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        const cursor = this.isEditableInput() ? '' : 'cursor-pointer';
        return this.open() || this.focused()
            ? `${base} ${cursor} border-pi-primary bg-pi-surface ring-2 ring-pi-primary/20`
            : `${base} ${cursor} border-pi-border-strong bg-pi-surface hover:border-pi-border-hover`;
    });

    protected readonly inputClasses = computed(() => {
        const base = 'w-full min-w-0 flex-1 bg-transparent font-mono outline-none';
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed text-pi-text-disabled placeholder:text-pi-text-disabled`;
        }
        const mode = this.isEditableInput() ? '' : 'cursor-pointer select-none caret-transparent';
        return `${base} ${mode} text-pi-text placeholder:text-pi-text-muted`;
    });

    protected readonly calendarCells = computed(() => {
        const y = this.viewYear();
        const m = this.viewMonth();
        const firstDay = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();

        const val = this.value();
        const singleYmd = typeof val === 'string' ? toLocalYmd(val) : null;
        const rangeStart = typeof val === 'object' && val ? toLocalYmd(val.start) : null;
        const rangeEnd = typeof val === 'object' && val ? toLocalYmd(val.end) : null;

        const cells: Array<{
            key: string;
            day: number | null;
            iso: string;
            classes: string;
        }> = [];

        for (let i = 0; i < firstDay; i++) {
            cells.push({ key: `empty-${i}`, day: null, iso: '', classes: 'h-8 w-8' });
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const iso = formatYmd(y, m, d);
            const isSelected = iso === singleYmd || iso === rangeStart || iso === rangeEnd;
            const inRange = Boolean(rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd);
            const isToday = iso === this.todayIso;

            let cls =
                'flex h-8 w-8 cursor-pointer items-center justify-center rounded-pi-md text-xs transition-colors ';
            if (isSelected) {
                cls += 'bg-pi-primary font-semibold text-pi-primary-fg ';
            } else if (inRange) {
                cls += 'bg-pi-sweet font-medium text-pi-on-sweet ';
            } else if (isToday) {
                cls += 'border border-pi-primary font-semibold text-pi-primary hover:bg-pi-surface-hover ';
            } else {
                cls += 'text-pi-text hover:bg-pi-surface-hover ';
            }

            cells.push({ key: iso, day: d, iso, classes: cls });
        }

        return cells;
    });

    protected toggle(): void {
        if (!this.isDisabled()) this.open.update((v) => !v);
    }

    protected onTriggerInputClick(): void {
        if (this.isDisabled()) return;
        if (!this.isEditableInput()) {
            this.open.update((v) => !v);
        } else if (!this.open()) {
            this.open.set(true);
        }
    }

    protected onInputFocus(): void {
        if (!this.isEditableInput()) return;
        this.focused.set(true);
    }

    protected onInputBlur(): void {
        if (!this.isEditableInput()) return;
        this.focused.set(false);
        this._commitManualInput();
        this._onTouched();
    }

    protected onDateInput(event: Event): void {
        if (this.isDisabled() || !this.isEditableInput()) return;
        const inputEl = event.target as HTMLInputElement;
        this.inputText.set(inputEl.value);
    }

    protected onInputKeyDown(event: KeyboardEvent): void {
        if (this.isDisabled() || !this.isEditableInput()) return;
        if (event.key === 'Escape') {
            this.inputText.set(this.displayText());
            this.open.set(false);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            this._commitManualInput();
            this.open.set(false);
        }
    }

    protected prevMonth(): void {
        if (this.viewMonth() === 0) {
            this.viewMonth.set(11);
            this.viewYear.update((y) => y - 1);
        } else {
            this.viewMonth.update((m) => m - 1);
        }
    }

    protected nextMonth(): void {
        if (this.viewMonth() === 11) {
            this.viewMonth.set(0);
            this.viewYear.update((y) => y + 1);
        } else {
            this.viewMonth.update((m) => m + 1);
        }
    }

    protected selectDay(ymd: string): void {
        if (!ymd) return;
        if (this.mode() === 'single') {
            const existing = typeof this.value() === 'string' ? (this.value() as string) : null;
            this._commit(buildIsoFromYmd(ymd, existing));
            this.open.set(false);
            return;
        }

        const cur = this.value();
        const range: IPiDateRange =
            typeof cur === 'object' && cur ? cur : { start: null, end: null };
        const startYmd = toLocalYmd(range.start);

        if (!startYmd || (startYmd && range.end)) {
            this._commit({ start: buildIsoFromYmd(ymd, range.start), end: null });
        } else if (ymd < startYmd) {
            this._commit({
                start: buildIsoFromYmd(ymd, null),
                end: buildIsoFromYmd(startYmd, range.start),
            });
            this.open.set(false);
        } else {
            this._commit({
                start: buildIsoFromYmd(startYmd, range.start),
                end: buildIsoFromYmd(ymd, range.end),
            });
            this.open.set(false);
        }
    }

    private _commitManualInput(): void {
        const raw = this.inputText().trim();
        if (!raw) {
            this._commit(null);
            return;
        }
        const ymd = toLocalYmd(raw, this.format());
        if (!ymd) {
            this.inputText.set(this.displayText());
            return;
        }
        const existing = typeof this.value() === 'string' ? (this.value() as string) : null;
        this._commit(buildIsoFromYmd(ymd, existing));
        this._syncCalendarViewFromValue();
    }

    private _syncCalendarViewFromValue(): void {
        const v = this.value();
        const raw = typeof v === 'string' ? v : v?.start ?? null;
        const d = parseToDate(raw);
        if (d) {
            this.viewYear.set(d.getFullYear());
            this.viewMonth.set(d.getMonth());
        }
    }

    private _commit(val: string | IPiDateRange | null): void {
        this.value.set(val);
        this._onChange(val);
        this._onTouched();
    }

    writeValue(value: string | IPiDateRange | null): void {
        this.value.set(value);
        this.inputText.set(this.displayText());
    }

    registerOnChange(fn: (value: string | IPiDateRange | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
