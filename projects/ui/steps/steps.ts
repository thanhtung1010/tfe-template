import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    contentChildren,
    forwardRef,
    input,
    model,
} from '@angular/core';
import { StepComponent } from './step';
import {
    IStepItem,
    IStepsContext,
    PI_STEPS_CONTEXT,
    PI_STEPS_DIRECTION,
    PI_STEPS_SIZE,
    PI_STEP_STATUS,
} from './steps.types';

@Component({
    selector: 'pi-steps',
    imports: [StepComponent],
    templateUrl: './steps.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_STEPS_CONTEXT,
            useExisting: forwardRef(() => StepsComponent),
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class StepsComponent implements IStepsContext {
    readonly current = model<number>(0);
    readonly direction = input<PI_STEPS_DIRECTION>('horizontal');
    readonly size = input<PI_STEPS_SIZE>('md');
    readonly status = input<PI_STEP_STATUS | undefined>(undefined);
    readonly clickable = input(false, { transform: booleanAttribute });
    readonly steps = input<ReadonlyArray<IStepItem>>([]);

    private readonly _projectedSteps = contentChildren(StepComponent);

    readonly stepCount = computed(() => {
        const dataSteps = this.steps();
        return dataSteps.length > 0 ? dataSteps.length : this._projectedSteps().length;
    });

    protected readonly hasDataSteps = computed(() => this.steps().length > 0);

    protected readonly containerClasses = computed(() =>
        this.direction() === 'vertical'
            ? 'flex w-full flex-col'
            : 'flex w-full items-center'
    );

    indexOf(step: unknown): number {
        return this._projectedSteps().indexOf(step as StepComponent);
    }

    selectStep(index: number): void {
        if (!this.clickable()) return;
        this.current.set(index);
    }
}

export { StepsComponent as PiSteps };
