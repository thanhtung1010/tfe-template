import { ChangeDetectionStrategy, Component, InjectionToken, Signal, input, output } from '@angular/core';

export interface IPiFormParent {
    readonly layout: Signal<'vertical' | 'horizontal'>;
    readonly labelWidth: Signal<string>;
}

export const PI_FORM_PARENT = new InjectionToken<IPiFormParent>('PI_FORM_PARENT');

@Component({
    selector: 'pi-form',
    template: `
        <form class="flex w-full flex-col gap-2" (submit)="onSubmit($event)" (reset)="onReset()">
            <ng-content />
        </form>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_FORM_PARENT,
            useExisting: PiForm,
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class PiForm {
    readonly layout = input<'vertical' | 'horizontal'>('vertical');
    readonly labelWidth = input<string>('140px');

    readonly submitted = output<void>();
    readonly resetForm = output<void>();

    protected onSubmit(event: Event): void {
        event.preventDefault();
        this.submitted.emit();
    }

    protected onReset(): void {
        this.resetForm.emit();
    }
}
