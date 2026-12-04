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
import {
    PI_ICON_CLOSE_CIRCLE,
    PI_ICON_EYE,
    PI_ICON_EYE_OFF,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { PI_INPUT_SIZE, PI_INPUT_STATUS, PI_INPUT_TYPE, PI_INPUT_VARIANT } from './input.types';

const SIZE_WRAPPER_CLASSES: Record<PI_INPUT_SIZE, string> = {
    sm: 'h-7 px-2 text-xs gap-1.5',
    md: 'h-8 px-3 text-sm gap-2',
    lg: 'h-10 px-3.5 text-base gap-2',
};

const ADDON_SIZE_CLASSES: Record<PI_INPUT_SIZE, string> = {
    sm: 'h-7 px-2 text-xs',
    md: 'h-8 px-3 text-sm',
    lg: 'h-10 px-3.5 text-base',
};

@Component({
    selector: 'pi-input',
    imports: [SvgLoaderComponent],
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
        class: 'inline-flex w-full items-stretch align-middle',
    },
})
export class InputComponent implements ControlValueAccessor, FormValueControl<string> {
    private readonly _svgService = inject(SvgLoaderService);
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
    readonly passwordToggle = input(true, { transform: booleanAttribute });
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

    constructor() {
        this._svgService.registerIcons({
            'pi-close-circle': PI_ICON_CLOSE_CIRCLE,
            'pi-eye': PI_ICON_EYE,
            'pi-eye-off': PI_ICON_EYE_OFF,
        });
    }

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

    protected readonly iconSize = computed(() => {
        const size = this.size();
        if (size === 'sm') return 13;
        if (size === 'lg') return 16;
        return 14;
    });

    protected readonly showClearButton = computed(
        () => this.allowClear() && !this.isDisabled() && !this.readonly() && this.value().length > 0
    );

    protected readonly showPasswordButton = computed(
        () => this.type() === 'password' && this.passwordToggle() && !this.isDisabled()
    );

    protected readonly passwordIconName = computed(() =>
        this._passwordVisible() ? 'pi-eye' : 'pi-eye-off'
    );

    protected readonly passwordToggleLabel = computed(() =>
        this._passwordVisible() ? 'Hide password' : 'Show password'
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
        () =>
            `inline-flex items-center shrink-0 border border-e-0 border-pi-border bg-pi-bg-subtle text-pi-text-secondary rounded-s-pi-md ${ADDON_SIZE_CLASSES[this.size()]}`
    );

    protected readonly addonAfterClasses = computed(
        () =>
            `inline-flex items-center shrink-0 border border-s-0 border-pi-border bg-pi-bg-subtle text-pi-text-secondary rounded-e-pi-md ${ADDON_SIZE_CLASSES[this.size()]}`
    );

    protected readonly wrapperClasses = computed(() => {
        const classes = [
            'inline-flex flex-1 min-w-0 items-center transition-colors duration-150',
            SIZE_WRAPPER_CLASSES[this.size()],
        ];

        const hasBefore = !!this.addonBefore();
        const hasAfter = !!this.addonAfter();
        if (hasBefore && hasAfter) {
            classes.push('rounded-none');
        } else if (hasBefore) {
            classes.push('rounded-e-pi-md');
        } else if (hasAfter) {
            classes.push('rounded-s-pi-md');
        } else {
            classes.push('rounded-pi-md');
        }

        const variant = this.variant();
        const status = this.effectiveStatus();
        const disabled = this.isDisabled();
        const focused = this._focused();

        if (variant === 'borderless') {
            classes.push('border border-transparent bg-transparent');
        } else if (variant === 'filled') {
            classes.push('border');
            if (disabled) {
                classes.push('bg-pi-bg-subtle border-pi-border text-pi-text-disabled cursor-not-allowed');
            } else if (status === 'error') {
                classes.push(
                    focused
                        ? 'bg-pi-surface border-pi-error ring-2 ring-pi-error/20'
                        : 'bg-pi-error-bg border-pi-error/60 hover:bg-pi-error-bg'
                );
            } else if (status === 'warning') {
                classes.push(
                    focused
                        ? 'bg-pi-surface border-pi-warning ring-2 ring-pi-warning/20'
                        : 'bg-pi-warning-bg border-pi-warning/60 hover:bg-pi-warning-bg'
                );
            } else {
                classes.push(
                    focused
                        ? 'bg-pi-surface border-pi-primary ring-2 ring-pi-primary/20'
                        : 'bg-pi-bg-subtle border-transparent hover:bg-pi-surface-hover'
                );
            }
        } else {
            classes.push('border');
            if (disabled) {
                classes.push('bg-pi-bg-subtle border-pi-border text-pi-text-disabled cursor-not-allowed');
            } else if (status === 'error') {
                classes.push(
                    focused
                        ? 'bg-pi-surface border-pi-error ring-2 ring-pi-error/20'
                        : 'bg-pi-surface border-pi-error hover:border-pi-error-hover'
                );
            } else if (status === 'warning') {
                classes.push(
                    focused
                        ? 'bg-pi-surface border-pi-warning ring-2 ring-pi-warning/20'
                        : 'bg-pi-surface border-pi-warning'
                );
            } else {
                classes.push(
                    focused
                        ? 'bg-pi-surface border-pi-primary ring-2 ring-pi-primary/20'
                        : 'bg-pi-surface border-pi-border hover:border-pi-border-hover'
                );
            }
        }

        return classes.join(' ');
    });

    protected readonly inputClasses = computed(() =>
        this.isDisabled()
            ? 'w-full min-w-0 flex-1 bg-transparent text-pi-text-disabled placeholder:text-pi-text-disabled outline-none cursor-not-allowed'
            : 'w-full min-w-0 flex-1 bg-transparent text-pi-text placeholder:text-pi-text-muted outline-none'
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
