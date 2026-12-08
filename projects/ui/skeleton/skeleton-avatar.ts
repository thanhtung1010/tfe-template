import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_SKELETON_SHAPE, PI_SKELETON_SIZE } from './skeleton.types';

const AVATAR_DIMENSIONS: Record<PI_SKELETON_SIZE, string> = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
};

@Component({
    selector: 'pi-skeleton-avatar',
    templateUrl: './skeleton-avatar.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-block shrink-0',
    },
})
export class SkeletonAvatarComponent {
    readonly size = input<PI_SKELETON_SIZE>('md');
    readonly shape = input<PI_SKELETON_SHAPE>('circle');
    readonly active = input(false, { transform: booleanAttribute });

    protected readonly classes = computed(() => {
        const radius = this.shape() === 'circle' ? 'rounded-full' : 'rounded-pi-lg';
        const pulse = this.active() ? 'animate-pulse' : '';
        return `block bg-pi-bg-muted ${AVATAR_DIMENSIONS[this.size()]} ${radius} ${pulse}`;
    });
}
