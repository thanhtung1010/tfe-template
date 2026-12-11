import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_LOADING_SIZE } from './loading.types';

const BUTTON_HEIGHTS: Record<PI_LOADING_SIZE, string> = {
    sm: 'h-8',
    md: 'h-9',
    lg: 'h-10',
};

const BUTTON_WIDTHS: Record<PI_LOADING_SIZE, string> = {
    sm: 'w-20',
    md: 'w-24',
    lg: 'w-28',
};

@Component({
    selector: 'pi-skeleton-button',
    template: `<span [class]="classes()" aria-hidden="true"></span>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class PiSkeletonButton {
    readonly size = input<PI_LOADING_SIZE>('md');
    readonly block = input(false, { transform: booleanAttribute });
    readonly active = input(true, { transform: booleanAttribute });

    protected readonly hostClasses = computed(() =>
        this.block() ? 'block w-full' : 'inline-block'
    );

    protected readonly classes = computed(() => {
        const width = this.block() ? 'w-full' : BUTTON_WIDTHS[this.size()];
        const surface = this.active() ? 'pi-skeleton' : 'pi-skeleton-static';
        return `block rounded-pi-md ${BUTTON_HEIGHTS[this.size()]} ${width} ${surface}`;
    });
}
