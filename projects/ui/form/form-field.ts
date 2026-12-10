import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    afterNextRender,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    inject,
    input,
    isDevMode,
    signal,
} from '@angular/core';
import { NgControl, ValidationErrors, Validators } from '@angular/forms';
import { PI_FORM_PARENT } from './form';

function formatValidationError(errors: ValidationErrors | null): string {
    if (!errors) return '';
    if (errors['required']) return 'This field is required.';
    if (errors['email']) return 'Please enter a valid email address.';
    if (errors['minlength']) {
        const req = (errors['minlength'] as { requiredLength?: number }).requiredLength;
        return req ? `Must be at least ${req} characters.` : 'Input is too short.';
    }
    if (errors['maxlength']) {
        const req = (errors['maxlength'] as { requiredLength?: number }).requiredLength;
        return req ? `Must be at most ${req} characters.` : 'Input is too long.';
    }
    if (errors['min']) {
        const min = (errors['min'] as { min?: number }).min;
        return min !== undefined ? `Value must be at least ${min}.` : 'Value is too small.';
    }
    if (errors['max']) {
        const max = (errors['max'] as { max?: number }).max;
        return max !== undefined ? `Value must be at most ${max}.` : 'Value is too large.';
    }
    if (errors['pattern']) return 'Invalid format.';
    const firstKey = Object.keys(errors)[0];
    const firstVal = firstKey ? errors[firstKey] : undefined;
    return typeof firstVal === 'string' ? firstVal : 'Invalid value.';
}

@Directive({ selector: '[piLabel]' })
export class PiFormFieldLabelDirective {}

@Directive({ selector: '[piHint]' })
export class PiFormFieldHintDirective {}

@Directive({ selector: '[piError]' })
export class PiFormFieldErrorDirective {}

@Directive({ selector: '[piFormFieldControl]' })
export class PiFormFieldControlDirective {}

@Component({
    selector: 'pi-form-field',
    templateUrl: './form-field.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiFormFieldComponent {
    private readonly _hostRef = inject(ElementRef<HTMLElement>);
    private readonly _parent = inject(PI_FORM_PARENT, { optional: true });

    readonly label = input<string>('');
    readonly required = input<boolean | undefined, unknown>(undefined, {
        transform: (value: unknown) =>
            value === undefined || value === null ? undefined : booleanAttribute(value),
    });
    readonly hint = input<string>('');
    readonly error = input<string>('');
    readonly forId = input<string>('');

    private readonly _customLabel = contentChild(PiFormFieldLabelDirective);
    private readonly _customHint = contentChild(PiFormFieldHintDirective);
    private readonly _customError = contentChild(PiFormFieldErrorDirective);
    private readonly _customControl = contentChild(PiFormFieldControlDirective, {
        descendants: true,
    });
    private readonly _ngControl = contentChild(NgControl, { descendants: true });

    private readonly _controlTick = signal(0);

    protected readonly isHorizontal = computed(
        () => this._parent?.layout() === 'horizontal'
    );
    protected readonly labelWidth = computed(
        () => this._parent?.labelWidth() ?? '140px'
    );

    protected readonly containerClasses = computed(() =>
        this.isHorizontal()
            ? 'flex w-full flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-4'
            : 'flex w-full flex-col'
    );

    protected readonly labelClasses = computed(() =>
        this.isHorizontal()
            ? 'flex shrink-0 items-center gap-1 text-sm font-medium text-pi-text sm:h-10 sm:justify-end'
            : 'mb-1.5 flex items-center gap-1 text-sm font-medium text-pi-text'
    );

    protected readonly hasLabel = computed(() => Boolean(this.label() || this._customLabel()));
    protected readonly hasCustomHint = computed(() => Boolean(this._customHint()));
    protected readonly hasCustomError = computed(() => Boolean(this._customError()));

    protected readonly isRequired = computed(() => {
        const explicit = this.required();
        if (explicit !== undefined) return explicit;
        this._controlTick();
        const ctrl = this._ngControl()?.control;
        return ctrl ? ctrl.hasValidator(Validators.required) : false;
    });

    protected readonly resolvedError = computed(() => {
        const explicit = this.error();
        if (explicit) return explicit;
        this._controlTick();
        const ctrl = this._ngControl()?.control;
        if (!ctrl || !ctrl.invalid || !(ctrl.touched || ctrl.dirty)) {
            return '';
        }
        return formatValidationError(ctrl.errors);
    });

    constructor() {
        effect((onCleanup) => {
            const ngCtrl = this._ngControl();
            const control = ngCtrl?.control;
            if (!control) return;
            const sub = control.events.subscribe(() => {
                this._controlTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });

        afterNextRender(() => {
            if (!isDevMode()) return;
            if (this._ngControl() || this._customControl()) return;
            const hasControlEl = Boolean(
                this._hostRef.nativeElement.querySelector(
                    'input, select, textarea, pi-input, pi-textarea, pi-editor, pi-input-number, pi-select, pi-date-picker, pi-time-picker, [role="combobox"], [role="textbox"]'
                )
            );
            if (!hasControlEl) {
                console.warn(
                    '<pi-form-field> requires a form control child (e.g. pi-input, pi-textarea, pi-editor, pi-select, pi-input-number, pi-date-picker, pi-time-picker, or a native input).'
                );
            }
        });
    }
}

export { PiFormFieldComponent as PiFormField };
