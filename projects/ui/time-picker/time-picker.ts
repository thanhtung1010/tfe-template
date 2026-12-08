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
import { SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';

const CLOCK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
    sm: 'h-8 text-xs',
    md: 'h-9 text-[13px]',
    lg: 'h-10 text-sm',
};

function rangeStrings(count: number, start = 0): readonly string[] {
    return Array.from({ length: count }, (_, i) => {
        const v = i + start;
        return v < 10 ? `0${v}` : String(v);
    });
}

const MINUTES_60 = rangeStrings(60);
const HOURS_24 = rangeStrings(24);
const HOURS_12 = rangeStrings(12, 1);

@Component({
    selector: 'pi-time-picker',
    imports: [SvgLoaderComponent],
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
    private readonly _svgService = inject(SvgLoaderService);

    readonly value = model<string | null>(null);
    readonly placeholder = input<string>('Select time');
    readonly use12Hours = input(false, { transform: booleanAttribute });
    readonly size = input<'sm' | 'md' | 'lg'>('lg');
    readonly disabled = input(false, { transform: booleanAttribute });

    protected readonly open = signal(false);
    protected readonly coords = signal({ top: -9999, left: -9999 });
    private readonly _cvaDisabled = signal(false);

    protected readonly draftHour = signal('09');
    protected readonly draftMinute = signal('00');
    protected readonly draftSecond = signal('00');
    protected readonly draftMeridiem = signal<'AM' | 'PM'>('AM');

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly minutes = MINUTES_60;
    protected readonly seconds = MINUTES_60;
    protected readonly hours = computed(() => (this.use12Hours() ? HOURS_12 : HOURS_24));
    protected readonly meridiemOptions = ['AM', 'PM'] as const;

    private _onChange: (value: string | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        this._svgService.registerIcons({ 'pi-clock': CLOCK_SVG });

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

    protected toggle(): void {
        if (this.isDisabled()) return;
        this.open.update((v) => !v);
    }

    protected setNow(): void {
        const d = new Date();
        const m = d.getMinutes();
        const s = d.getSeconds();
        let h = d.getHours();
        if (this.use12Hours()) {
            this.draftMeridiem.set(h >= 12 ? 'PM' : 'AM');
            h = h % 12 || 12;
        }
        this.draftHour.set(h < 10 ? `0${h}` : String(h));
        this.draftMinute.set(m < 10 ? `0${m}` : String(m));
        this.draftSecond.set(s < 10 ? `0${s}` : String(s));
        this.confirm();
    }

    protected confirm(): void {
        const base = `${this.draftHour()}:${this.draftMinute()}:${this.draftSecond()}`;
        const formatted = this.use12Hours() ? `${base} ${this.draftMeridiem()}` : base;
        this.value.set(formatted);
        this._onChange(formatted);
        this._onTouched();
        this.open.set(false);
    }

    writeValue(value: string | null): void {
        this.value.set(value);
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
}
