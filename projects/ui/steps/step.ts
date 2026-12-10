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
import { IconComponent } from 'pi/icon';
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
        if (this.isVertical()) return 'block w-full';
        return this.isLast() ? 'flex shrink-0 items-center' : 'flex min-w-0 flex-1 items-center';
    });

    protected readonly triggerClasses = computed(() => {
        const base = 'inline-flex items-start gap-2.5 text-left transition-opacity';
        const align = this.isVertical() ? 'items-start' : 'items-center';
        const cursor = this.isClickable()
            ? 'cursor-pointer hover:opacity-85'
            : this.disabled()
              ? 'cursor-not-allowed opacity-60'
              : 'cursor-default';
        return `${base} ${align} ${cursor}`;
    });

    protected readonly indicatorClasses = computed(() => {
        const dim = this.isSmall() ? 'h-6 w-6 text-xs' : 'h-8 w-8 text-[13px]';
        const trans = this.animated()
            ? 'transition-[background-color,border-color,color,transform] duration-200 ease-out'
            : 'transition-none';
        const base = `inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${trans} ${dim}`;

        switch (this.resolvedStatus()) {
            case 'finish':
                return `${base} border border-pi-primary bg-pi-sweet text-pi-primary`;
            case 'process':
                return `${base} bg-pi-primary text-pi-primary-fg`;
            case 'error':
                return `${base} border border-pi-error bg-pi-error-bg text-pi-error`;
            case 'wait':
            default:
                return `${base} border border-pi-border-strong bg-pi-bg-subtle text-pi-text-muted`;
        }
    });

    protected readonly titleClasses = computed(() => {
        const textSize = this.isSmall() ? 'text-[13px]' : 'text-sm';
        const trans = this.animated() ? 'transition-colors duration-200' : 'transition-none';
        switch (this.resolvedStatus()) {
            case 'error':
                return `${textSize} ${trans} font-semibold text-pi-error`;
            case 'process':
                return `${textSize} ${trans} font-semibold text-pi-text`;
            case 'finish':
                return `${textSize} ${trans} font-medium text-pi-text`;
            case 'wait':
            default:
                return `${textSize} ${trans} font-medium text-pi-text-muted`;
        }
    });

    protected readonly descriptionClasses = computed(() => {
        const trans = this.animated() ? 'transition-colors duration-200' : 'transition-none';
        return this.resolvedStatus() === 'error'
            ? `text-xs leading-4 ${trans} text-pi-error-text`
            : `text-xs leading-4 ${trans} text-pi-text-muted`;
    });

    protected readonly horizontalConnectorFillClasses = computed(() => {
        const trans = this.animated() ? 'transition-transform duration-250 ease-out' : 'transition-none';
        const scale = this.resolvedStatus() === 'finish' ? 'scale-x-100' : 'scale-x-0';
        return `absolute inset-0 origin-left rounded-full bg-pi-primary ${trans} ${scale}`;
    });

    protected readonly verticalConnectorFillClasses = computed(() => {
        const trans = this.animated() ? 'transition-transform duration-250 ease-out' : 'transition-none';
        const scale = this.resolvedStatus() === 'finish' ? 'scale-y-100' : 'scale-y-0';
        return `absolute inset-0 origin-top rounded-full bg-pi-primary ${trans} ${scale}`;
    });

    protected onSelect(): void {
        if (!this.isClickable() || !this._ctx) return;
        this._ctx.selectStep(this.resolvedIndex());
    }
}

export { StepComponent as PiStep };
