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

export interface IPiFormErrorMessages {
    readonly required: string;
    readonly email: string;
    readonly minlength: string;
    readonly maxlength: string;
    readonly min: string;
    readonly max: string;
    readonly pattern: string;
    readonly invalid: string;
}

const DEFAULT_ERROR_MESSAGES: IPiFormErrorMessages = {
    required: 'This field is required.',
    email: 'Please enter a valid email address.',
    minlength: 'Input is too short.',
    maxlength: 'Input is too long.',
    min: 'Value is too small.',
    max: 'Value is too large.',
    pattern: 'Invalid format.',
    invalid: 'Invalid value.',
};

function formatValidationError(
    errors: ValidationErrors | null,
    overrides: Partial<IPiFormErrorMessages>
): string {
    if (!errors) return '';
    const msgs = { ...DEFAULT_ERROR_MESSAGES, ...overrides };
    if (errors['required']) return msgs.required;
    if (errors['email']) return msgs.email;
    if (errors['minlength']) {
        if (overrides.minlength) return overrides.minlength;
        const req = (errors['minlength'] as { requiredLength?: number }).requiredLength;
        return req ? `Must be at least ${req} characters.` : msgs.minlength;
    }
    if (errors['maxlength']) {
        if (overrides.maxlength) return overrides.maxlength;
        const req = (errors['maxlength'] as { requiredLength?: number }).requiredLength;
        return req ? `Must be at most ${req} characters.` : msgs.maxlength;
    }
    if (errors['min']) {
        if (overrides.min) return overrides.min;
        const min = (errors['min'] as { min?: number }).min;
        return min !== undefined ? `Value must be at least ${min}.` : msgs.min;
    }
    if (errors['max']) {
        if (overrides.max) return overrides.max;
        const max = (errors['max'] as { max?: number }).max;
        return max !== undefined ? `Value must be at most ${max}.` : msgs.max;
    }
    if (errors['pattern']) return msgs.pattern;
    const firstKey = Object.keys(errors)[0];
    const firstVal = firstKey ? errors[firstKey] : undefined;
    return typeof firstVal === 'string' ? firstVal : msgs.invalid;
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
        class: 'pi-form-field-host',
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
    readonly errorMessages = input<Partial<IPiFormErrorMessages>>({});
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
        this.isHorizontal() ? 'pi-form-field pi-form-field--horizontal' : 'pi-form-field'
    );

    protected readonly labelClasses = computed(() =>
        this.isHorizontal() ? 'pi-form-field-label pi-form-field-label--horizontal' : 'pi-form-field-label'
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
        return formatValidationError(ctrl.errors, this.errorMessages());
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
