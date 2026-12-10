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
        class: 'inline-flex align-top',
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
        const cursor = this.isDisabled() ? 'cursor-not-allowed' : 'cursor-pointer';

        if (this.isButtonMode()) {
            const focusRing = this._focused() ? 'ring-2 ring-pi-primary/25' : '';
            if (this.isSolidButton()) {
                const base = `relative z-10 inline-flex h-8 select-none items-center justify-center rounded-pi-sm bg-transparent px-4 text-[13px] transition-colors duration-150 ${cursor} ${focusRing}`;
                if (this.isDisabled()) {
                    return this.isSelected()
                        ? `${base} font-semibold text-pi-text-disabled`
                        : `${base} font-medium text-pi-text-disabled`;
                }
                return this.isSelected()
                    ? `${base} font-semibold text-pi-primary-fg`
                    : `${base} font-medium text-pi-text-secondary hover:text-pi-text`;
            }

            const base = `relative inline-flex h-10 select-none items-center justify-center rounded-pi-md border px-4 text-[13px] transition-all duration-150 ${cursor} ${focusRing}`;
            if (this.isDisabled()) {
                return `${base} border-pi-border bg-pi-bg-disabled font-medium text-pi-text-disabled`;
            }
            return this.isSelected()
                ? `${base} border-pi-primary bg-pi-sweet font-semibold text-pi-on-sweet`
                : `${base} border-pi-border-strong bg-pi-surface font-medium text-pi-text hover:border-pi-border-hover`;
        }

        const align = this.description() ? 'items-start' : 'items-center';
        return `group relative inline-flex select-none gap-2.5 ${align} ${cursor}`;
    });

    protected readonly circleClasses = computed(() => {
        const offset = this.description() ? 'mt-0.5' : '';
        const base = `relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-all duration-150 ${offset}`;
        const selected = this.isSelected();
        const disabled = this.isDisabled();
        const focusRing = this._focused() ? 'ring-2 ring-pi-primary/25' : '';

        if (disabled) {
            return selected
                ? `${base} border-pi-border bg-pi-bg-muted`
                : `${base} border-pi-border bg-pi-bg-disabled`;
        }

        return selected
            ? `${base} border-pi-primary bg-pi-primary group-hover:border-pi-primary-hover group-hover:bg-pi-primary-hover ${focusRing}`
            : `${base} border-pi-border-strong bg-pi-surface group-hover:border-pi-border-hover ${focusRing}`;
    });

    protected readonly dotClasses = computed(() =>
        this.isDisabled()
            ? 'h-2 w-2 rounded-full bg-pi-text-disabled'
            : 'h-2 w-2 rounded-full bg-pi-primary-fg'
    );

    protected readonly labelClasses = computed(() =>
        this.isDisabled()
            ? 'text-sm font-medium text-pi-text-disabled'
            : 'text-sm font-medium text-pi-text'
    );

    protected readonly descriptionClasses = computed(() =>
        this.isDisabled() ? 'text-xs text-pi-text-disabled' : 'text-xs text-pi-text-muted'
    );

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
