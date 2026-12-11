import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_LOADING_SIZE, PI_SKELETON_SHAPE } from './loading.types';

const AVATAR_DIMENSIONS: Record<PI_LOADING_SIZE, string> = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
};

@Component({
    selector: 'pi-skeleton-avatar',
    template: `<span [class]="classes()" aria-hidden="true"></span>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-block shrink-0',
    },
})
export class PiSkeletonAvatar {
    readonly size = input<PI_LOADING_SIZE>('md');
    readonly shape = input<PI_SKELETON_SHAPE>('circle');
    readonly active = input(true, { transform: booleanAttribute });

    protected readonly classes = computed(() => {
        const radius = this.shape() === 'circle' ? 'rounded-full' : 'rounded-pi-lg';
        const surface = this.active() ? 'pi-skeleton' : 'pi-skeleton-static';
        return `block ${AVATAR_DIMENSIONS[this.size()]} ${radius} ${surface}`;
    });
}
