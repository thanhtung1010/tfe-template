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
        class: 'pi-checkbox-host',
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
        const classes = ['pi-checkbox', `pi-checkbox--${this.effectiveSize()}`];
        if (this.description()) classes.push('pi-checkbox--with-desc');
        if (this.isDisabled()) classes.push('pi-checkbox--disabled');
        if (this.effectiveStatus() === 'error') classes.push('pi-checkbox--error');
        if (this.isChecked() || this.indeterminate()) classes.push('pi-checkbox--checked');
        if (this._focused()) classes.push('pi-checkbox--focused');
        return classes.join(' ');
    });

    protected readonly boxClasses = computed(() => 'pi-checkbox-box');

    protected readonly iconSizeClass = computed(() => 'pi-checkbox-icon');

    protected readonly labelClasses = computed(() => 'pi-checkbox-label');

    protected readonly descriptionClasses = computed(() => 'pi-checkbox-description');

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
