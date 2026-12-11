import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@pi/base/icon';
import { PI_INPUT_SIZE, PI_INPUT_STATUS, PI_INPUT_TYPE, PI_INPUT_VARIANT } from './input.types';

@Component({
    selector: 'pi-input',
    imports: [IconComponent],
    templateUrl: './input.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => InputComponent),
            multi: true,
        },
    ],
    host: {
        class: 'pi-input-host',
    },
})
export class InputComponent implements ControlValueAccessor, FormValueControl<string> {
    private readonly _nativeInput = viewChild<ElementRef<HTMLInputElement>>('nativeInput');

    readonly value = model<string>('');
    readonly type = input<PI_INPUT_TYPE>('text');
    readonly placeholder = input<string>('');
    readonly size = input<PI_INPUT_SIZE>('md');
    readonly variant = input<PI_INPUT_VARIANT>('outlined');
    readonly status = input<PI_INPUT_STATUS>('');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly allowClear = input(false, { transform: booleanAttribute });
    readonly clearAriaLabel = input<string>('Clear input');
    readonly passwordToggle = input(true, { transform: booleanAttribute });
    readonly showPasswordAriaLabel = input<string>('Show password');
    readonly hidePasswordAriaLabel = input<string>('Hide password');
    readonly showCount = input(false, { transform: booleanAttribute });
    readonly maxLength = input<number | undefined, unknown>(undefined, {
        transform: (v: unknown) =>
            v === undefined || v === null || v === '' ? undefined : numberAttribute(v),
    });
    readonly name = input<string>('');
    readonly inputId = input<string | undefined>(undefined);
    readonly autocomplete = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly prefixIcon = input<string | undefined>(undefined);
    readonly suffixIcon = input<string | undefined>(undefined);
    readonly addonBefore = input<string | undefined>(undefined);
    readonly addonAfter = input<string | undefined>(undefined);

    readonly cleared = output<void>();
    readonly touch = output<void>();

    private readonly _focused = signal(false);
    private readonly _passwordVisible = signal(false);
    private readonly _cvaDisabled = signal(false);

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());

    protected readonly effectiveStatus = computed<PI_INPUT_STATUS>(() => {
        const status = this.status();
        if (status) return status;
        return this.invalid() && this.touched() ? 'error' : '';
    });

    protected readonly nativeType = computed<PI_INPUT_TYPE>(() => {
        if (this.type() === 'password' && this._passwordVisible()) {
            return 'text';
        }
        return this.type();
    });

    protected readonly iconSize = computed(() => 15);

    protected readonly showClearButton = computed(
        () => this.allowClear() && !this.isDisabled() && !this.readonly() && this.value().length > 0
    );

    protected readonly showPasswordButton = computed(
        () => this.type() === 'password' && this.passwordToggle() && !this.isDisabled()
    );

    protected readonly passwordIconName = computed(() =>
        this._passwordVisible() ? 'eye' : 'eye-off'
    );

    protected readonly passwordToggleLabel = computed(() =>
        this._passwordVisible() ? this.hidePasswordAriaLabel() : this.showPasswordAriaLabel()
    );

    protected readonly countText = computed(() => {
        if (!this.showCount()) return null;
        const len = this.value().length;
        const max = this.maxLength();
        return max !== undefined ? `${len} / ${max}` : `${len}`;
    });

    protected readonly ariaInvalid = computed(() =>
        this.effectiveStatus() === 'error' || this.invalid() ? 'true' : null
    );

    protected readonly addonBeforeClasses = computed(
        () => `pi-input-addon pi-input-addon--before pi-input-addon--${this.size()}`
    );

    protected readonly addonAfterClasses = computed(
        () => `pi-input-addon pi-input-addon--after pi-input-addon--${this.size()}`
    );

    protected readonly wrapperClasses = computed(() => {
        const classes = ['pi-input', `pi-input--${this.size()}`, `pi-input--${this.variant()}`];

        if (this.addonBefore()) classes.push('pi-input--has-before');
        if (this.addonAfter()) classes.push('pi-input--has-after');
        if (this.effectiveStatus()) classes.push(`pi-input--status-${this.effectiveStatus()}`);
        if (this.isDisabled()) classes.push('pi-input--disabled');
        if (this._focused()) classes.push('pi-input--focused');

        return classes.join(' ');
    });

    protected readonly inputClasses = computed(() =>
        this.isDisabled() ? 'pi-input-control pi-input-control--disabled' : 'pi-input-control'
    );

    writeValue(value: string | null): void {
        this.value.set(value ?? '');
    }

    registerOnChange(fn: (value: string) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    focus(options?: FocusOptions): void {
        this._nativeInput()?.nativeElement.focus(options);
    }

    reset(): void {
        this.value.set('');
        this._onChange('');
    }

    protected onNativeInput(event: Event): void {
        const nextValue = (event.target as HTMLInputElement).value;
        this.value.set(nextValue);
        this._onChange(nextValue);
    }

    protected onNativeFocus(): void {
        this._focused.set(true);
    }

    protected onNativeBlur(): void {
        this._focused.set(false);
        this._onTouched();
        this.touch.emit();
    }

    protected onClear(): void {
        this.value.set('');
        this._onChange('');
        this.cleared.emit();
        this.focus();
    }

    protected onTogglePassword(): void {
        this._passwordVisible.update((visible) => !visible);
    }
}
