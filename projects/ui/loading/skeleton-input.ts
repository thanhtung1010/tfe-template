import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_LOADING_SIZE } from './loading.types';

const INPUT_HEIGHTS: Record<PI_LOADING_SIZE, string> = {
    sm: 'h-8',
    md: 'h-9',
    lg: 'h-10',
};

@Component({
    selector: 'pi-skeleton-input',
    template: `<span [class]="classes()" aria-hidden="true"></span>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class PiSkeletonInput {
    readonly size = input<PI_LOADING_SIZE>('lg');
    readonly block = input(false, { transform: booleanAttribute });
    readonly active = input(true, { transform: booleanAttribute });

    protected readonly hostClasses = computed(() =>
        this.block() ? 'block w-full' : 'inline-block'
    );

    protected readonly classes = computed(() => {
        const width = this.block() ? 'w-full' : 'w-56';
        const surface = this.active() ? 'pi-skeleton' : 'pi-skeleton-static';
        return `block rounded-pi-md ${INPUT_HEIGHTS[this.size()]} ${width} ${surface}`;
    });
}
