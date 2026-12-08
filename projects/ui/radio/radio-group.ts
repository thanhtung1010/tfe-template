import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    forwardRef,
    input,
    model,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
    PI_RADIO_BUTTON_STYLE,
    PI_RADIO_DIRECTION,
    PI_RADIO_OPTION_TYPE,
} from './radio.types';

let nextGroupId = 0;

@Component({
    selector: 'pi-radio-group',
    templateUrl: './radio-group.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiRadioGroup),
            multi: true,
        },
    ],
    host: {
        class: 'block',
        role: 'radiogroup',
    },
})
export class PiRadioGroup implements ControlValueAccessor {
    private readonly _autoName = `pi-radio-group-${++nextGroupId}`;

    readonly value = model<string | number | null>(null);
    readonly direction = input<PI_RADIO_DIRECTION>('horizontal');
    readonly optionType = input<PI_RADIO_OPTION_TYPE>('default');
    readonly buttonStyle = input<PI_RADIO_BUTTON_STYLE>('outline');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly name = input<string>('');

    private readonly _cvaDisabled = signal(false);
    private _onChange: (value: string | number | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    readonly groupName = computed(() => this.name() || this._autoName);

    protected readonly containerClasses = computed(() => {
        if (this.optionType() === 'button') {
            if (this.buttonStyle() === 'solid') {
                return 'inline-flex h-10 items-center gap-1 rounded-pi-md border border-pi-border bg-pi-bg-subtle p-1';
            }
            return 'inline-flex flex-wrap items-center gap-2';
        }
        return this.direction() === 'vertical'
            ? 'flex flex-col gap-3'
            : 'flex flex-wrap items-center gap-x-6 gap-y-2.5';
    });

    selectValue(itemValue: string | number): void {
        if (this.isDisabled()) return;
        this.value.set(itemValue);
        this._onChange(itemValue);
        this._onTouched();
    }

    markTouched(): void {
        this._onTouched();
    }

    writeValue(value: string | number | null): void {
        this.value.set(value ?? null);
    }

    registerOnChange(fn: (value: string | number | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
