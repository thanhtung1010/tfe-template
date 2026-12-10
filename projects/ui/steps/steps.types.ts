import { InjectionToken, Signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';

export type PI_STEPS_DIRECTION = 'horizontal' | 'vertical';
export type PI_STEPS_SIZE = 'sm' | 'md';
export type PI_STEP_STATUS = 'wait' | 'process' | 'finish' | 'error';

export interface IStepItem {
    readonly title: string;
    readonly description?: string;
    readonly icon?: string;
    readonly status?: PI_STEP_STATUS;
    readonly disabled?: boolean;
    readonly form?: AbstractControl | null;
}

export interface IStepsContext {
    readonly direction: Signal<PI_STEPS_DIRECTION>;
    readonly size: Signal<PI_STEPS_SIZE>;
    readonly current: Signal<number>;
    readonly status: Signal<PI_STEP_STATUS | undefined>;
    readonly clickable: Signal<boolean>;
    readonly animated: Signal<boolean>;
    readonly panelEnterClass: Signal<string>;
    readonly stepCount: Signal<number>;
    indexOf(step: unknown): number;
    selectStep(index: number): void;
}

export const PI_STEPS_CONTEXT = new InjectionToken<IStepsContext>('PI_STEPS_CONTEXT');
