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
import { PiOverlayService } from 'pi/internal/overlay';
import {
    PI_ICON_CHEVRON_LEFT,
    PI_ICON_CHEVRON_RIGHT,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { IPiDateRange, PI_DATE_PICKER_MODE, PI_DATE_PICKER_SIZE } from './date-picker.types';

const CALENDAR_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>';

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

function pad2(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

function formatIso(y: number, m: number, d: number): string {
    return `${y}-${pad2(m + 1)}-${pad2(d)}`;
}

@Component({
    selector: 'pi-date-picker',
    imports: [SvgLoaderComponent],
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
    private readonly _svgService = inject(SvgLoaderService);

    readonly mode = input<PI_DATE_PICKER_MODE>('single');
    readonly value = model<string | IPiDateRange | null>(null);
    readonly placeholder = input<string>('Select date');
    readonly size = input<PI_DATE_PICKER_SIZE>('lg');
    readonly disabled = input(false, { transform: booleanAttribute });

    protected readonly weekdays = WEEKDAYS;
    protected readonly open = signal(false);
    protected readonly coords = signal({ top: -9999, left: -9999 });
    private readonly _cvaDisabled = signal(false);

    private readonly _now = new Date();
    protected readonly viewYear = signal(this._now.getFullYear());
    protected readonly viewMonth = signal(this._now.getMonth());
    protected readonly todayIso = formatIso(
        this._now.getFullYear(),
        this._now.getMonth(),
        this._now.getDate()
    );

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string | IPiDateRange | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        this._svgService.registerIcons({
            'pi-calendar': CALENDAR_SVG,
            'pi-chevron-left': PI_ICON_CHEVRON_LEFT,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
            this.coords.set({ top: pos.top, left: pos.left });

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly monthLabel = computed(() => `${MONTHS[this.viewMonth()]} ${this.viewYear()}`);

    protected readonly displayText = computed(() => {
        const v = this.value();
        if (!v) return '';
        if (typeof v === 'string') return v;
        if (v.start && v.end) return `${v.start} → ${v.end}`;
        return v.start ?? '';
    });

    protected readonly triggerClasses = computed(() => {
        const sizeCls = SIZE_CLASSES[this.size()];
        const base = `flex w-full items-center justify-between gap-2 rounded-pi-md border px-3 transition-all duration-150 ${sizeCls}`;
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        return this.open()
            ? `${base} cursor-pointer border-pi-primary bg-pi-surface ring-2 ring-pi-primary/20`
            : `${base} cursor-pointer border-pi-border-strong bg-pi-surface hover:border-pi-border-hover`;
    });

    protected readonly calendarCells = computed(() => {
        const y = this.viewYear();
        const m = this.viewMonth();
        const firstDay = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();

        const val = this.value();
        const singleVal = typeof val === 'string' ? val : null;
        const rangeStart = typeof val === 'object' && val ? val.start : null;
        const rangeEnd = typeof val === 'object' && val ? val.end : null;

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
            const iso = formatIso(y, m, d);
            const isSelected = iso === singleVal || iso === rangeStart || iso === rangeEnd;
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

    protected selectDay(iso: string): void {
        if (!iso) return;
        if (this.mode() === 'single') {
            this._commit(iso);
            this.open.set(false);
            return;
        }

        const cur = this.value();
        const range: IPiDateRange =
            typeof cur === 'object' && cur ? cur : { start: null, end: null };

        if (!range.start || (range.start && range.end)) {
            this._commit({ start: iso, end: null });
        } else if (iso < range.start) {
            this._commit({ start: iso, end: range.start });
            this.open.set(false);
        } else {
            this._commit({ start: range.start, end: iso });
            this.open.set(false);
        }
    }

    private _commit(val: string | IPiDateRange | null): void {
        this.value.set(val);
        this._onChange(val);
        this._onTouched();
    }

    writeValue(value: string | IPiDateRange | null): void {
        this.value.set(value);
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
