import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_SKELETON_SIZE } from './skeleton.types';

const BUTTON_DIMENSIONS: Record<PI_SKELETON_SIZE, string> = {
    sm: 'h-8 w-20',
    md: 'h-9 w-24',
    lg: 'h-10 w-28',
};

@Component({
    selector: 'pi-skeleton-button',
    templateUrl: './skeleton-button.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class SkeletonButtonComponent {
    readonly size = input<PI_SKELETON_SIZE>('md');
    readonly block = input(false, { transform: booleanAttribute });
    readonly active = input(false, { transform: booleanAttribute });

    protected readonly hostClasses = computed(() =>
        this.block() ? 'block w-full' : 'inline-block'
    );

    protected readonly classes = computed(() => {
        const dims = this.block()
            ? `${BUTTON_DIMENSIONS[this.size()].split(' ')[0]} w-full`
            : BUTTON_DIMENSIONS[this.size()];
        const pulse = this.active() ? 'animate-pulse' : '';
        return `block rounded-pi-md bg-pi-bg-muted ${dims} ${pulse}`;
    });
}
