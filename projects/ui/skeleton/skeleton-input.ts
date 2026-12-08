import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_SKELETON_SIZE } from './skeleton.types';

const INPUT_HEIGHTS: Record<PI_SKELETON_SIZE, string> = {
    sm: 'h-8',
    md: 'h-9',
    lg: 'h-10',
};

@Component({
    selector: 'pi-skeleton-input',
    templateUrl: './skeleton-input.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class SkeletonInputComponent {
    readonly size = input<PI_SKELETON_SIZE>('lg');
    readonly block = input(false, { transform: booleanAttribute });
    readonly active = input(false, { transform: booleanAttribute });

    protected readonly hostClasses = computed(() =>
        this.block() ? 'block w-full' : 'inline-block'
    );

    protected readonly classes = computed(() => {
        const width = this.block() ? 'w-full' : 'w-56';
        const pulse = this.active() ? 'animate-pulse' : '';
        return `block rounded-pi-md border border-pi-border bg-pi-bg-muted ${INPUT_HEIGHTS[this.size()]} ${width} ${pulse}`;
    });
}
