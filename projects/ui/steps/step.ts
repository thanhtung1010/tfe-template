import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';
import {
    PI_ICON_CHECK,
    PI_ICON_CLOSE,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { PI_STEPS_CONTEXT, PI_STEP_STATUS } from './steps.types';

@Component({
    selector: 'pi-step',
    imports: [SvgLoaderComponent],
    templateUrl: './step.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class StepComponent {
    private readonly _ctx = inject(PI_STEPS_CONTEXT, { optional: true });
    private readonly _svgService = inject(SvgLoaderService);

    readonly title = input<string>('');
    readonly description = input<string>('');
    readonly icon = input<string | undefined>(undefined);
    readonly status = input<PI_STEP_STATUS | undefined>(undefined);
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly stepIndex = input<number | undefined>(undefined);
    readonly lastStep = input<boolean | undefined>(undefined);

    constructor() {
        this._svgService.registerIcons({
            'pi-check': PI_ICON_CHECK,
            'pi-close': PI_ICON_CLOSE,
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

    protected readonly resolvedStatus = computed<PI_STEP_STATUS>(() => {
        const explicit = this.status();
        if (explicit) return explicit;

        const current = this._ctx?.current() ?? 0;
        const idx = this.resolvedIndex();
        if (idx < current) return 'finish';
        if (idx === current) return this._ctx?.status() ?? 'process';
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
        const base = `inline-flex shrink-0 items-center justify-center rounded-full font-semibold transition-colors ${dim}`;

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
        switch (this.resolvedStatus()) {
            case 'error':
                return `${textSize} font-semibold text-pi-error`;
            case 'process':
                return `${textSize} font-semibold text-pi-text`;
            case 'finish':
                return `${textSize} font-medium text-pi-text`;
            case 'wait':
            default:
                return `${textSize} font-medium text-pi-text-muted`;
        }
    });

    protected readonly descriptionClasses = computed(() =>
        this.resolvedStatus() === 'error'
            ? 'text-xs leading-4 text-pi-error-text'
            : 'text-xs leading-4 text-pi-text-muted'
    );

    protected readonly horizontalConnectorClasses = computed(() => {
        const color = this.resolvedStatus() === 'finish' ? 'bg-pi-primary' : 'bg-pi-border';
        return `mx-3 h-0.5 min-w-6 flex-1 rounded-full transition-colors ${color}`;
    });

    protected readonly verticalConnectorClasses = computed(() => {
        const color = this.resolvedStatus() === 'finish' ? 'bg-pi-primary' : 'bg-pi-border';
        return `my-1.5 w-0.5 flex-1 min-h-6 rounded-full transition-colors ${color}`;
    });

    protected onSelect(): void {
        if (!this.isClickable() || !this._ctx) return;
        this._ctx.selectStep(this.resolvedIndex());
    }
}

export { StepComponent as PiStep };
