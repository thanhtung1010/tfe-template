import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_LOADING_SIZE, PI_SKELETON_SHAPE } from './loading.types';

@Component({
    selector: 'pi-skeleton-avatar',
    template: `<span [class]="classes()" aria-hidden="true"></span>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-skeleton-avatar-host',
    },
})
export class PiSkeletonAvatar {
    readonly size = input<PI_LOADING_SIZE>('md');
    readonly shape = input<PI_SKELETON_SHAPE>('circle');
    readonly active = input(true, { transform: booleanAttribute });

    protected readonly classes = computed(() => {
        const surface = this.active() ? 'pi-skeleton' : 'pi-skeleton-static';
        return `pi-skeleton-avatar-shape pi-skeleton-avatar--${this.size()} pi-skeleton-avatar--${this.shape()} ${surface}`;
    });
}
