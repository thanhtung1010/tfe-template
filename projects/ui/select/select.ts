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
    PI_ICON_CHECK,
    PI_ICON_CHEVRON_DOWN,
    PI_ICON_CLOSE,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { IPiSelectOption, PI_SELECT_SIZE } from './select.types';

const SIZE_CLASSES: Record<PI_SELECT_SIZE, string> = {
    sm: 'min-h-8 text-xs',
    md: 'min-h-9 text-[13px]',
    lg: 'min-h-10 text-sm',
};

const SEARCH_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';

@Component({
    selector: 'pi-select',
    imports: [SvgLoaderComponent],
    templateUrl: './select.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiSelect),
            multi: true,
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class PiSelect implements ControlValueAccessor {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _svgService = inject(SvgLoaderService);

    readonly options = input<readonly IPiSelectOption[]>([]);
    readonly value = model<string | readonly string[] | null>(null);
    readonly placeholder = input<string>('Select...');
    readonly size = input<PI_SELECT_SIZE>('lg');
    readonly multiple = input(false, { transform: booleanAttribute });
    readonly searchable = input(false, { transform: booleanAttribute });
    readonly clearable = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });

    protected readonly open = signal(false);
    protected readonly query = signal('');
    protected readonly coords = signal({ top: -9999, left: -9999, width: 240 });
    private readonly _cvaDisabled = signal(false);

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    private _onChange: (value: string | readonly string[] | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        this._svgService.registerIcons({
            'pi-chevron-down': PI_ICON_CHEVRON_DOWN,
            'pi-check': PI_ICON_CHECK,
            'pi-close': PI_ICON_CLOSE,
            'pi-search': SEARCH_SVG,
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 6);
            this.coords.set({ top: pos.top, left: pos.left, width: trigger.offsetWidth });

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());

    protected readonly selectedArray = computed<readonly string[]>(() => {
        const v = this.value();
        if (Array.isArray(v)) return v;
        return typeof v === 'string' && v.length > 0 ? [v] : [];
    });

    protected readonly selectedLabels = computed(() => {
        const map = new Map(this.options().map((o) => [o.value, o.label]));
        return this.selectedArray().map((val) => ({ value: val, label: map.get(val) ?? val }));
    });

    protected readonly hasValue = computed(() => this.selectedArray().length > 0);

    protected readonly triggerClasses = computed(() => {
        const sizeCls = SIZE_CLASSES[this.size()];
        const base = `flex w-full items-center justify-between gap-2 rounded-pi-md border px-3 py-1 transition-all duration-150 ${sizeCls}`;
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        if (this.invalid()) {
            return `${base} cursor-pointer border-pi-error bg-pi-surface`;
        }
        return this.open()
            ? `${base} cursor-pointer border-pi-primary bg-pi-surface ring-2 ring-pi-primary/20`
            : `${base} cursor-pointer border-pi-border-strong bg-pi-surface hover:border-pi-border-hover`;
    });

    protected readonly filteredOptions = computed(() => {
        const q = this.query().trim().toLowerCase();
        const selected = new Set(this.selectedArray());
        return this.options()
            .filter((o) => !q || o.label.toLowerCase().includes(q))
            .map((o) => ({
                ...o,
                selected: selected.has(o.value),
                classes: o.disabled
                    ? 'flex h-8 w-full cursor-not-allowed items-center justify-between rounded-pi-sm px-2.5 text-[13px] text-pi-text-disabled'
                    : selected.has(o.value)
                    ? 'flex h-8 w-full cursor-pointer items-center justify-between rounded-pi-sm bg-pi-bg-selected px-2.5 text-[13px] font-semibold text-pi-primary'
                    : 'flex h-8 w-full cursor-pointer items-center justify-between rounded-pi-sm px-2.5 text-[13px] text-pi-text hover:bg-pi-surface-hover',
            }));
    });

    protected toggle(): void {
        if (this.isDisabled()) return;
        this.open.update((v) => !v);
        if (this.open()) this.query.set('');
    }

    protected onSearchInput(event: Event): void {
        this.query.set((event.target as HTMLInputElement).value);
    }

    protected selectOption(opt: IPiSelectOption): void {
        if (opt.disabled) return;
        if (this.multiple()) {
            const cur = this.selectedArray();
            const next = cur.includes(opt.value)
                ? cur.filter((v) => v !== opt.value)
                : [...cur, opt.value];
            this._commit(next);
        } else {
            this._commit(opt.value);
            this.open.set(false);
        }
    }

    protected removeTag(event: Event, val: string): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this._commit(this.selectedArray().filter((v) => v !== val));
    }

    protected clearAll(event: Event): void {
        event.stopPropagation();
        if (this.isDisabled()) return;
        this._commit(this.multiple() ? [] : null);
    }

    private _commit(val: string | readonly string[] | null): void {
        this.value.set(val);
        this._onChange(val);
        this._onTouched();
    }

    writeValue(value: string | readonly string[] | null): void {
        this.value.set(value);
    }

    registerOnChange(fn: (value: string | readonly string[] | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
