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
import { IconComponent } from '@pi/base/icon';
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
        class: 'pi-switch-host',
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
        const classes = ['pi-switch', `pi-switch--${this.size()}`];
        if (this.hasInnerLabels()) classes.push('pi-switch--with-labels');
        if (this.description()) classes.push('pi-switch--with-desc');
        if (this.checked()) classes.push('pi-switch--checked');
        if (this.disabled() || this._cvaDisabled()) classes.push('pi-switch--disabled');
        if (this.loading()) classes.push('pi-switch--loading');
        if (this._focused()) classes.push('pi-switch--focused');
        return classes.join(' ');
    });

    protected readonly trackClasses = computed(() => 'pi-switch-track');

    protected readonly thumbClasses = computed(() => 'pi-switch-thumb');

    protected readonly checkedLabelClasses = computed(() => 'pi-switch-inner-label pi-switch-inner-label--checked');

    protected readonly uncheckedLabelClasses = computed(() => 'pi-switch-inner-label pi-switch-inner-label--unchecked');

    protected readonly thumbIconColor = computed(() => {
        if (this.disabled() || this._cvaDisabled()) {
            return 'var(--pi-text-disabled)';
        }
        return this.checked() ? 'var(--pi-primary)' : 'var(--pi-neutral-500)';
    });

    protected readonly spinnerClasses = computed(() => 'pi-switch-spinner');

    protected readonly labelClasses = computed(() => 'pi-switch-label');

    protected readonly descriptionClasses = computed(() => 'pi-switch-description');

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
