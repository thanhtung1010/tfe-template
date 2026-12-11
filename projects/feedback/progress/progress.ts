import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    numberAttribute,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import {
    PI_PROGRESS_LABEL_POSITION,
    PI_PROGRESS_SIZE,
    PI_PROGRESS_STATUS,
    PI_PROGRESS_TYPE,
} from './progress.types';

@Component({
    selector: 'pi-progress',
    imports: [IconComponent],
    templateUrl: './progress.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class ProgressComponent {

    readonly type = input<PI_PROGRESS_TYPE>('line');
    readonly percent = input(0, { transform: numberAttribute });
    readonly status = input<PI_PROGRESS_STATUS>('default');
    readonly size = input<PI_PROGRESS_SIZE>('md');
    readonly showInfo = input(true, { transform: booleanAttribute });
    readonly labelPosition = input<PI_PROGRESS_LABEL_POSITION>('outside');

    protected readonly hostClasses = computed(() =>
        this.type() === 'circle' ? 'pi-progress-host pi-progress-host--circle' : 'pi-progress-host'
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
            return 'pi-progress-track pi-progress-track--inside';
        }
        return `pi-progress-track pi-progress-track--${this.size()}`;
    });

    protected readonly barClasses = computed(() => {
        const classes = ['pi-progress-bar', `pi-progress-bar--${this.status()}`];
        if (this.isInsideLabel()) {
            classes.push('pi-progress-bar--inside');
        }
        return classes.join(' ');
    });

    protected readonly barWidth = computed(() => `${this.clampedPercent()}%`);

    protected readonly outsideTextClasses = computed(
        () => `pi-progress-text pi-progress-text--${this.status()}`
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
    protected readonly circleStrokeClass = computed(
        () => `pi-progress-circle-stroke pi-progress-circle-stroke--${this.status()}`
    );
    protected readonly circleIconSize = computed(() => (this.size() === 'sm' ? 18 : 24));
    protected readonly circleTextClasses = computed(() =>
        this.size() === 'sm'
            ? 'pi-progress-circle-text pi-progress-circle-text--sm'
            : 'pi-progress-circle-text'
    );
    protected readonly isSuccessStatus = computed(() => this.status() === 'success');
    protected readonly isErrorStatus = computed(() => this.status() === 'error');
    protected readonly statusIconName = computed(() =>
        this.isErrorStatus() ? 'x' : 'check'
    );
    protected readonly statusIconClass = computed(() =>
        this.isErrorStatus()
            ? 'pi-progress-status-icon pi-progress-status-icon--error'
            : 'pi-progress-status-icon pi-progress-status-icon--success'
    );
}
