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
import { IconComponent } from 'pi/icon';
import { PI_SWITCH_SIZE } from './switch.types';

@Component({
    selector: 'pi-switch',
    imports: [IconComponent],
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
    readonly icon = input<string | null>(null);
    readonly activeIcon = input<string | null>(null);
    readonly inactiveIcon = input<string | null>(null);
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

    protected readonly resolvedThumbIcon = computed(() =>
        this.checked() ? (this.activeIcon() ?? this.icon()) : (this.inactiveIcon() ?? this.icon())
    );

    protected readonly thumbIconSize = computed(() => (this.size() === 'sm' ? 10 : 12));
    protected readonly thumbLeft = computed(() => {
        if (!this.checked()) return 'calc(0% + 2px)';
        return this.size() === 'sm' ? 'calc(100% - 18px)' : 'calc(100% - 22px)';
    });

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
                ? 'h-5 min-w-11'
                : 'h-5 w-9'
            : hasLabels
              ? 'h-6 min-w-[52px]'
              : 'h-6 w-11';

        const base = `relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-150 motion-reduce:transition-none ${dim}`;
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

        return `absolute top-1/2 -translate-y-1/2 inline-flex shrink-0 items-center justify-center rounded-full transition-[left] duration-200 ease-out motion-reduce:transition-none ${dim} ${bg}`;
    });

    protected readonly checkedLabelClasses = computed(() => {
        const pad = this.size() === 'sm' ? 'pl-1.5 pr-5' : 'pl-2 pr-6';
        const vis = this.checked() ? 'opacity-100' : 'opacity-0';
        return `col-start-1 row-start-1 text-center text-[10px] font-bold leading-none tracking-wide text-pi-primary-fg transition-opacity duration-150 motion-reduce:transition-none ${pad} ${vis}`;
    });

    protected readonly uncheckedLabelClasses = computed(() => {
        const pad = this.size() === 'sm' ? 'pl-5 pr-1.5' : 'pl-6 pr-2';
        const vis = this.checked() ? 'opacity-0' : 'opacity-100';
        return `col-start-1 row-start-1 text-center text-[10px] font-bold leading-none tracking-wide text-pi-text-muted transition-opacity duration-150 motion-reduce:transition-none ${pad} ${vis}`;
    });

    protected readonly thumbIconColor = computed(() => {
        if (this.disabled() || this._cvaDisabled()) {
            return 'var(--color-pi-text-disabled)';
        }
        return this.checked() ? 'var(--color-pi-primary)' : 'var(--pi-neutral-500)';
    });

    protected readonly spinnerClasses = computed(() => {
        const dim = this.size() === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3';
        return `animate-spin ${dim}`;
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
