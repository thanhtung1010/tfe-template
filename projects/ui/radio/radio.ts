import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
    signal,
} from '@angular/core';
import { PiRadioGroup } from './radio-group';

@Component({
    selector: 'pi-radio',
    templateUrl: './radio.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-radio-host',
    },
})
export class PiRadio {
    private readonly _group = inject(PiRadioGroup, { optional: true });
    readonly el = inject(ElementRef<HTMLElement>);

    readonly value = input<string | number>('');
    readonly checked = model<boolean>(false);
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly description = input<string | undefined>(undefined);
    readonly name = input<string>('');
    readonly inputId = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);

    private readonly _focused = signal(false);

    protected readonly isDisabled = computed(
        () => this.disabled() || (this._group?.isDisabled() ?? false)
    );

    protected readonly effectiveName = computed(
        () => this.name() || this._group?.groupName() || ''
    );

    protected readonly isSelected = computed(() => {
        if (this._group) {
            return this._group.value() === this.value();
        }
        return this.checked();
    });

    protected readonly isButtonMode = computed(() => this._group?.optionType() === 'button');
    protected readonly isSolidButton = computed(
        () => this.isButtonMode() && this._group?.buttonStyle() === 'solid'
    );

    protected readonly rootClasses = computed(() => {
        const classes = ['pi-radio'];
        if (this.isButtonMode()) {
            classes.push(this.isSolidButton() ? 'pi-radio--solid-button' : 'pi-radio--outline-button');
        }
        if (this.description()) classes.push('pi-radio--with-desc');
        if (this.isSelected()) classes.push('pi-radio--selected');
        if (this.isDisabled()) classes.push('pi-radio--disabled');
        if (this._focused()) classes.push('pi-radio--focused');
        return classes.join(' ');
    });

    protected readonly circleClasses = computed(() => 'pi-radio-circle');

    protected readonly dotClasses = computed(() => 'pi-radio-dot');

    protected readonly labelClasses = computed(() => 'pi-radio-label');

    protected readonly descriptionClasses = computed(() => 'pi-radio-description');

    protected onNativeChange(): void {
        if (this.isDisabled()) return;
        if (this._group) {
            this._group.selectValue(this.value());
        } else {
            this.checked.set(true);
        }
    }

    protected onNativeFocus(): void {
        this._focused.set(true);
    }

    protected onNativeBlur(): void {
        this._focused.set(false);
        this._group?.markTouched();
    }
}
