import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IPiFormParent, PI_FORM_PARENT } from './form-item';

@Component({
    selector: 'pi-form',
    template: `
        <form class="flex w-full flex-col gap-4" (submit)="onSubmit($event)" (reset)="onReset()">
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
export class PiForm implements IPiFormParent {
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
