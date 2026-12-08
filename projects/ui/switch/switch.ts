import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    forwardRef,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PI_SWITCH_SIZE } from './switch.types';

@Component({
    selector: 'pi-switch',
    templateUrl: './switch.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiSwitch),
            multi: true,
        },
    ],
    host: {
        class: 'inline-flex align-middle',
    },
})
export class PiSwitch implements ControlValueAccessor {
    readonly checked = model<boolean>(false);
    readonly size = input<PI_SWITCH_SIZE>('md');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly loading = input(false, { transform: booleanAttribute });
    readonly checkedLabel = input<string | undefined>(undefined);
    readonly uncheckedLabel = input<string | undefined>(undefined);
    readonly description = input<string | undefined>(undefined);
    readonly inputId = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly touch = output<void>();

    private readonly _cvaDisabled = signal(false);
    private readonly _focused = signal(false);

    private _onChange: (value: boolean) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(
        () => this.disabled() || this._cvaDisabled() || this.loading()
    );

    protected readonly hasInnerLabels = computed(
        () => Boolean(this.checkedLabel() || this.uncheckedLabel())
    );

    protected readonly innerText = computed(() =>
        this.checked() ? (this.checkedLabel() ?? '') : (this.uncheckedLabel() ?? '')
    );

    protected readonly ariaChecked = computed(() => (this.checked() ? 'true' : 'false'));

    protected readonly rootClasses = computed(() => {
        const align = this.description() ? 'items-start' : 'items-center';
        const cursor = this.isDisabled() ? 'cursor-not-allowed' : 'cursor-pointer';
        return `inline-flex select-none gap-2.5 ${align} ${cursor}`;
    });

    protected readonly trackClasses = computed(() => {
        const isSm = this.size() === 'sm';
        const hasLabels = this.hasInnerLabels();
        const dim = isSm
            ? hasLabels
                ? 'h-5 min-w-11 px-0.5'
                : 'h-5 w-9 p-0.5'
            : hasLabels
              ? 'h-6 min-w-[52px] px-0.5'
              : 'h-6 w-11 p-0.5';

        const base = `relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-150 ${dim}`;
        const checked = this.checked();
        const disabled = this.disabled() || this._cvaDisabled();
        const focusRing = this._focused() ? 'ring-2 ring-pi-primary/25' : '';

        if (disabled) {
            return checked
                ? `${base} border-pi-border bg-pi-bg-muted ${focusRing}`
                : `${base} border-pi-border bg-pi-bg-disabled ${focusRing}`;
        }

        const loadingOpacity = this.loading() ? 'opacity-80' : '';
        return checked
            ? `${base} border-pi-primary bg-pi-primary ${loadingOpacity} ${focusRing}`
            : `${base} border-pi-border bg-pi-bg-muted hover:border-pi-border-strong ${loadingOpacity} ${focusRing}`;
    });

    protected readonly thumbClasses = computed(() => {
        const isSm = this.size() === 'sm';
        const dim = isSm ? 'h-4 w-4' : 'h-5 w-5';
        const checked = this.checked();
        const disabled = this.disabled() || this._cvaDisabled();

        const bg = disabled
            ? checked
                ? 'bg-pi-text-disabled'
                : 'bg-pi-surface'
            : 'bg-pi-primary-fg shadow-xs';

        const translate = this.hasInnerLabels()
            ? ''
            : checked
              ? isSm
                  ? 'translate-x-4'
                  : 'translate-x-5'
              : 'translate-x-0';

        return `inline-flex shrink-0 items-center justify-center rounded-full transition-transform duration-150 ${dim} ${bg} ${translate}`;
    });

    protected readonly innerLabelClasses = computed(() => {
        const color = this.checked() ? 'text-pi-primary-fg' : 'text-pi-text-muted';
        const pad = this.checked() ? 'pl-1.5 pr-1' : 'pl-1 pr-1.5';
        return `text-[10px] font-bold leading-none tracking-wide ${color} ${pad}`;
    });

    protected readonly spinnerClasses = computed(() => {
        const dim = this.size() === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3';
        const color = this.checked() ? 'text-pi-primary' : 'text-pi-text-muted';
        return `animate-spin ${dim} ${color}`;
    });

    protected readonly labelClasses = computed(() =>
        this.disabled() || this._cvaDisabled()
            ? 'text-sm font-medium text-pi-text-disabled'
            : 'text-sm font-medium text-pi-text'
    );

    protected readonly descriptionClasses = computed(() =>
        this.disabled() || this._cvaDisabled()
            ? 'text-xs text-pi-text-disabled'
            : 'text-xs text-pi-text-muted'
    );

    writeValue(value: boolean | null): void {
        this.checked.set(Boolean(value));
    }

    registerOnChange(fn: (value: boolean) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onToggle(): void {
        if (this.isDisabled()) return;
        const next = !this.checked();
        this.checked.set(next);
        this._onChange(next);
    }

    protected onFocus(): void {
        this._focused.set(true);
    }

    protected onBlur(): void {
        this._focused.set(false);
        this._onTouched();
        this.touch.emit();
    }
}
