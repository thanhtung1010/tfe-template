import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    numberAttribute,
} from '@angular/core';
import {
    PI_ICON_CHECK,
    PI_ICON_CLOSE,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import {
    PI_PROGRESS_LABEL_POSITION,
    PI_PROGRESS_SIZE,
    PI_PROGRESS_STATUS,
    PI_PROGRESS_TYPE,
} from './progress.types';

const STATUS_BAR_CLASSES: Record<PI_PROGRESS_STATUS, string> = {
    default: 'bg-pi-primary',
    success: 'bg-pi-success',
    warning: 'bg-pi-warning',
    error: 'bg-pi-error',
};

const STATUS_STROKE_CLASSES: Record<PI_PROGRESS_STATUS, string> = {
    default: 'text-pi-primary',
    success: 'text-pi-success',
    warning: 'text-pi-warning',
    error: 'text-pi-error',
};

const STATUS_TEXT_CLASSES: Record<PI_PROGRESS_STATUS, string> = {
    default: 'text-pi-text-secondary',
    success: 'text-pi-success-text',
    warning: 'text-pi-warning-text',
    error: 'text-pi-error-text',
};

@Component({
    selector: 'pi-progress',
    imports: [SvgLoaderComponent],
    templateUrl: './progress.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class ProgressComponent {
    private readonly _svgService = inject(SvgLoaderService);

    readonly type = input<PI_PROGRESS_TYPE>('line');
    readonly percent = input(0, { transform: numberAttribute });
    readonly status = input<PI_PROGRESS_STATUS>('default');
    readonly size = input<PI_PROGRESS_SIZE>('md');
    readonly showInfo = input(true, { transform: booleanAttribute });
    readonly labelPosition = input<PI_PROGRESS_LABEL_POSITION>('outside');

    constructor() {
        this._svgService.registerIcons({
            'pi-check': PI_ICON_CHECK,
            'pi-close': PI_ICON_CLOSE,
        });
    }

    protected readonly hostClasses = computed(() =>
        this.type() === 'circle' ? 'inline-flex items-center justify-center' : 'block w-full'
    );

    protected readonly clampedPercent = computed(() => {
        const value = this.percent();
        if (!Number.isFinite(value)) return 0;
        return Math.min(100, Math.max(0, Math.round(value)));
    });

    protected readonly isInsideLabel = computed(
        () => this.type() === 'line' && this.labelPosition() === 'inside' && this.showInfo()
    );

    protected readonly trackClasses = computed(() => {
        if (this.isInsideLabel()) {
            return 'h-5 w-full overflow-hidden rounded-full bg-pi-bg-muted';
        }
        const height = this.size() === 'sm' ? 'h-1' : 'h-2';
        return `${height} w-full flex-1 overflow-hidden rounded-full bg-pi-bg-muted`;
    });

    protected readonly barClasses = computed(() => {
        const color = STATUS_BAR_CLASSES[this.status()];
        const base = `h-full rounded-full transition-all duration-300 ${color}`;
        return this.isInsideLabel()
            ? `${base} flex items-center justify-end px-2.5`
            : base;
    });

    protected readonly barWidth = computed(() => `${this.clampedPercent()}%`);

    protected readonly outsideTextClasses = computed(
        () => `shrink-0 font-mono text-xs font-semibold ${STATUS_TEXT_CLASSES[this.status()]}`
    );

    // Circular ring geometry
    protected readonly circleDiameter = computed(() => (this.size() === 'sm' ? 64 : 96));
    protected readonly circleStrokeWidth = computed(() => (this.size() === 'sm' ? 5 : 7));
    protected readonly circleCenter = computed(() => this.circleDiameter() / 2);
    protected readonly circleRadius = computed(
        () => this.circleCenter() - this.circleStrokeWidth()
    );
    protected readonly circleCircumference = computed(
        () => 2 * Math.PI * this.circleRadius()
    );
    protected readonly circleDashOffset = computed(() => {
        const c = this.circleCircumference();
        return c - (c * this.clampedPercent()) / 100;
    });
    protected readonly circleViewBox = computed(
        () => `0 0 ${this.circleDiameter()} ${this.circleDiameter()}`
    );
    protected readonly circleStrokeClass = computed(() => STATUS_STROKE_CLASSES[this.status()]);
    protected readonly circleIconSize = computed(() => (this.size() === 'sm' ? 18 : 24));
    protected readonly circleTextClasses = computed(() =>
        this.size() === 'sm'
            ? 'font-mono text-[13px] font-bold text-pi-text'
            : 'font-mono text-lg font-bold text-pi-text'
    );
    protected readonly isSuccessStatus = computed(() => this.status() === 'success');
    protected readonly isErrorStatus = computed(() => this.status() === 'error');
    protected readonly statusIconName = computed(() =>
        this.isErrorStatus() ? 'pi-close' : 'pi-check'
    );
    protected readonly statusIconClass = computed(() =>
        this.isErrorStatus() ? 'text-pi-error' : 'text-pi-success'
    );
}
