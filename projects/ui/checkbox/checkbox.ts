import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PiCheckboxGroup } from './checkbox-group';
import { PI_CHECKBOX_SIZE, PI_CHECKBOX_STATUS } from './checkbox.types';

@Component({
    selector: 'pi-checkbox',
    templateUrl: './checkbox.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiCheckbox),
            multi: true,
        },
    ],
    host: {
        class: 'inline-flex align-top',
    },
})
export class PiCheckbox implements ControlValueAccessor {
    private readonly _group = inject(PiCheckboxGroup, { optional: true });

    readonly checked = model<boolean>(false);
    readonly value = input<string | number | undefined>(undefined);
    readonly indeterminate = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly status = input<PI_CHECKBOX_STATUS>('');
    readonly size = input<PI_CHECKBOX_SIZE>('md');
    readonly description = input<string | undefined>(undefined);
    readonly name = input<string>('');
    readonly inputId = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly touch = output<void>();

    private readonly _cvaDisabled = signal(false);
    private readonly _focused = signal(false);

    private _onChange: (value: boolean) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(
        () => this.disabled() || this._cvaDisabled() || (this._group?.isDisabled() ?? false)
    );

    protected readonly effectiveSize = computed<PI_CHECKBOX_SIZE>(
        () => this._group?.size() ?? this.size()
    );

    protected readonly isChecked = computed(() => {
        const group = this._group;
        const itemValue = this.value();
        if (group && itemValue !== undefined) {
            return group.value().includes(itemValue);
        }
        return this.checked();
    });

    protected readonly effectiveStatus = computed<PI_CHECKBOX_STATUS>(() => {
        const status = this.status();
        if (status) return status;
        return this.invalid() ? 'error' : '';
    });

    protected readonly showCheckIcon = computed(() => !this.indeterminate() && this.isChecked());

    protected readonly ariaChecked = computed(() => {
        if (this.indeterminate()) return 'mixed';
        return this.isChecked() ? 'true' : 'false';
    });

    protected readonly ariaInvalid = computed(() =>
        this.effectiveStatus() === 'error' || this.invalid() ? 'true' : null
    );

    protected readonly rootClasses = computed(() => {
        const gap = this.effectiveSize() === 'sm' ? 'gap-2' : 'gap-2.5';
        const align = this.description() ? 'items-start' : 'items-center';
        const cursor = this.isDisabled() ? 'cursor-not-allowed' : 'cursor-pointer';
        return `group relative inline-flex select-none ${gap} ${align} ${cursor}`;
    });

    protected readonly boxClasses = computed(() => {
        const isSm = this.effectiveSize() === 'sm';
        const dim = isSm ? 'w-4 h-4 rounded-[4px]' : 'w-5 h-5 rounded-pi-sm';
        const offset = this.description() ? (isSm ? 'mt-0.5' : 'mt-0.5') : '';
        const base = `relative inline-flex shrink-0 items-center justify-center border-[1.5px] transition-all duration-150 ${dim} ${offset}`;

        const active = this.isChecked() || this.indeterminate();
        const disabled = this.isDisabled();
        const isError = this.effectiveStatus() === 'error';
        const focused = this._focused();

        if (disabled) {
            return active
                ? `${base} bg-pi-bg-muted border-pi-border text-pi-text-disabled`
                : `${base} bg-pi-bg-disabled border-pi-border`;
        }

        if (isError) {
            const focusRing = focused ? 'ring-2 ring-pi-error/25' : '';
            return active
                ? `${base} bg-pi-error border-pi-error text-pi-primary-fg ${focusRing}`
                : `${base} bg-pi-error-bg border-pi-error hover:border-pi-error-hover ${focusRing}`;
        }

        const focusRing = focused ? 'ring-2 ring-pi-primary/25' : '';
        return active
            ? `${base} bg-pi-primary border-pi-primary text-pi-primary-fg group-hover:bg-pi-primary-hover group-hover:border-pi-primary-hover ${focusRing}`
            : `${base} bg-pi-surface border-pi-border-strong group-hover:border-pi-border-hover ${focusRing}`;
    });

    protected readonly iconSizeClass = computed(() =>
        this.effectiveSize() === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'
    );

    protected readonly labelClasses = computed(() => {
        const sizeClass =
            this.effectiveSize() === 'sm' ? 'text-[13px] leading-[18px]' : 'text-[15px] leading-[20px]';
        if (this.isDisabled()) return `font-medium text-pi-text-disabled ${sizeClass}`;
        if (this.effectiveStatus() === 'error') return `font-medium text-pi-error-text ${sizeClass}`;
        return `font-medium text-pi-text ${sizeClass}`;
    });

    protected readonly descriptionClasses = computed(() => {
        const sizeClass = this.effectiveSize() === 'sm' ? 'text-xs' : 'text-[13px]';
        if (this.isDisabled()) return `text-pi-text-disabled ${sizeClass}`;
        if (this.effectiveStatus() === 'error') return `text-pi-error-text ${sizeClass}`;
        return `text-pi-text-muted ${sizeClass}`;
    });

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

    protected onNativeChange(event: Event): void {
        if (this.isDisabled()) return;
        const inputEl = event.target as HTMLInputElement;
        const group = this._group;
        const itemValue = this.value();

        if (group && itemValue !== undefined) {
            group.toggleValue(itemValue);
            return;
        }

        const next = inputEl.checked;
        this.checked.set(next);
        this._onChange(next);
    }

    protected onNativeFocus(): void {
        this._focused.set(true);
    }

    protected onNativeBlur(): void {
        this._focused.set(false);
        this._onTouched();
        this.touch.emit();
    }
}
