import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    TemplateRef,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    signal,
    viewChild,
} from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { IconComponent } from '@pi/base/icon';
import { PI_STEPS_CONTEXT, PI_STEP_STATUS } from './steps.types';

@Component({
    selector: 'pi-step',
    imports: [NgTemplateOutlet, IconComponent],
    templateUrl: './step.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class StepComponent {
    private readonly _ctx = inject(PI_STEPS_CONTEXT, { optional: true });

    readonly title = input<string>('');
    readonly description = input<string>('');
    readonly icon = input<string | undefined>(undefined);
    readonly status = input<PI_STEP_STATUS | undefined>(undefined);
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly stepIndex = input<number | undefined>(undefined);
    readonly lastStep = input<boolean | undefined>(undefined);
    readonly form = input<AbstractControl | null>(null);

    readonly contentTemplate = viewChild<TemplateRef<unknown>>('stepContent');

    private readonly _formVersion = signal(0);

    constructor() {
        effect((onCleanup) => {
            const control = this.form();
            if (!control) return;
            const sub = control.events.subscribe(() => {
                this._formVersion.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly resolvedIndex = computed(() => {
        const explicit = this.stepIndex();
        if (explicit !== undefined) return explicit;
        return this._ctx ? Math.max(0, this._ctx.indexOf(this)) : 0;
    });

    protected readonly displayNumber = computed(() => this.resolvedIndex() + 1);

    protected readonly isLast = computed(() => {
        const explicit = this.lastStep();
        if (explicit !== undefined) return explicit;
        return this._ctx ? this.resolvedIndex() >= this._ctx.stepCount() - 1 : true;
    });

    protected readonly direction = computed(() => this._ctx?.direction() ?? 'horizontal');
    protected readonly size = computed(() => this._ctx?.size() ?? 'md');
    protected readonly isVertical = computed(() => this.direction() === 'vertical');
    protected readonly isSmall = computed(() => this.size() === 'sm');
    protected readonly animated = computed(() => this._ctx?.animated() ?? true);
    protected readonly isCurrent = computed(
        () => this.resolvedIndex() === (this._ctx?.current() ?? 0)
    );
    protected readonly panelEnterClass = computed(() => this._ctx?.panelEnterClass() ?? '');
    protected readonly iconEnterClass = computed(() =>
        this.animated() ? 'pi-step-icon-enter' : ''
    );

    protected readonly resolvedStatus = computed<PI_STEP_STATUS>(() => {
        const explicit = this.status();
        if (explicit) return explicit;

        const current = this._ctx?.current() ?? 0;
        const idx = this.resolvedIndex();
        const isPastStep = idx < current;
        const isCurrentStep = idx === current;
        const control = this.form();

        if (control) {
            this._formVersion();
            if (control.invalid && (control.touched || control.dirty || isPastStep)) {
                return 'error';
            }
            if (isCurrentStep || control.pending) {
                return this._ctx?.status() ?? 'process';
            }
            if (control.valid && (isPastStep || control.dirty || control.touched)) {
                return 'finish';
            }
            return 'wait';
        }

        if (isPastStep) return 'finish';
        if (isCurrentStep) return this._ctx?.status() ?? 'process';
        return 'wait';
    });

    protected readonly isClickable = computed(
        () => Boolean(this._ctx?.clickable()) && !this.disabled()
    );

    protected readonly showCheckIcon = computed(
        () => !this.icon() && this.resolvedStatus() === 'finish'
    );

    protected readonly showErrorIcon = computed(
        () => !this.icon() && this.resolvedStatus() === 'error'
    );

    protected readonly iconSize = computed(() => (this.isSmall() ? 13 : 15));

    protected readonly hostClasses = computed(() => {
        const classes = ['pi-step'];
        if (this.isVertical()) classes.push('pi-step--vertical');
        if (this.isLast()) classes.push('pi-step--last');
        if (this.isSmall()) classes.push('pi-step--sm');
        if (this.animated()) classes.push('pi-step--animated');
        if (this.isClickable()) classes.push('pi-step--clickable');
        if (this.disabled()) classes.push('pi-step--disabled');
        classes.push(`pi-step--${this.resolvedStatus()}`);
        return classes.join(' ');
    });

    protected readonly triggerClasses = computed(() => 'pi-step-trigger');

    protected readonly indicatorClasses = computed(() => 'pi-step-indicator');

    protected readonly titleClasses = computed(() => 'pi-step-title');

    protected readonly descriptionClasses = computed(() => 'pi-step-description');

    protected readonly horizontalConnectorFillClasses = computed(() => 'pi-step-connector-fill pi-step-connector-fill--horizontal');

    protected readonly verticalConnectorFillClasses = computed(() => 'pi-step-connector-fill pi-step-connector-fill--vertical');

    protected onSelect(): void {
        if (!this.isClickable() || !this._ctx) return;
        this._ctx.selectStep(this.resolvedIndex());
    }
}

export { StepComponent as PiStep };
