import {
    ChangeDetectionStrategy,
    Component,
    InjectionToken,
    Signal,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';

export interface IPiFormParent {
    readonly layout: Signal<'vertical' | 'horizontal'>;
    readonly labelWidth: Signal<string>;
}

export const PI_FORM_PARENT = new InjectionToken<IPiFormParent>('PI_FORM_PARENT');

@Component({
    selector: 'pi-form-item',
    template: `
        <div [class]="containerClasses()">
            @if (label()) {
                <label [class]="labelClasses()" [style.width]="isHorizontal() ? labelWidth() : null">
                    <span>{{ label() }}</span>
                    @if (required()) {
                        <span class="ml-0.5 font-semibold text-pi-error">*</span>
                    }
                </label>
            }
            <div class="min-w-0 flex-1 space-y-1.5">
                <ng-content />
                @if (error()) {
                    <p class="text-xs font-medium text-pi-error">{{ error() }}</p>
                } @else if (helper()) {
                    <p class="text-xs text-pi-text-muted">{{ helper() }}</p>
                }
            </div>
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiFormItem {
    private readonly _parent = inject(PI_FORM_PARENT, { optional: true });

    readonly label = input<string>('');
    readonly required = input(false, { transform: booleanAttribute });
    readonly helper = input<string>('');
    readonly error = input<string>('');

    protected readonly isHorizontal = computed(
        () => this._parent?.layout() === 'horizontal'
    );
    protected readonly labelWidth = computed(
        () => this._parent?.labelWidth() ?? '140px'
    );

    protected readonly containerClasses = computed(() =>
        this.isHorizontal()
            ? 'flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4'
            : 'flex flex-col gap-1.5'
    );

    protected readonly labelClasses = computed(() =>
        this.isHorizontal()
            ? 'flex shrink-0 items-center text-[13px] font-medium text-pi-text sm:justify-end sm:h-10'
            : 'flex items-center text-[13px] font-medium text-pi-text'
    );
}
