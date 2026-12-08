import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    numberAttribute,
} from '@angular/core';
import { ISkeletonRow, PI_SKELETON_SIZE } from './skeleton.types';

const AVATAR_SIZE_CLASSES: Record<PI_SKELETON_SIZE, string> = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
};

@Component({
    selector: 'pi-skeleton',
    templateUrl: './skeleton.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class SkeletonComponent {
    readonly loading = input(true, { transform: booleanAttribute });
    readonly active = input(false, { transform: booleanAttribute });
    readonly avatar = input(false, { transform: booleanAttribute });
    readonly avatarSize = input<PI_SKELETON_SIZE>('md');
    readonly title = input(true, { transform: booleanAttribute });
    readonly rows = input(3, { transform: numberAttribute });

    protected readonly pulseClass = computed(() =>
        this.active() ? 'animate-pulse' : ''
    );

    protected readonly avatarClasses = computed(
        () =>
            `shrink-0 rounded-full bg-pi-bg-muted ${AVATAR_SIZE_CLASSES[this.avatarSize()]} ${this.pulseClass()}`
    );

    protected readonly titleClasses = computed(
        () => `h-4 w-2/5 rounded-pi-sm bg-pi-bg-muted ${this.pulseClass()}`
    );

    protected readonly rowItems = computed<readonly ISkeletonRow[]>(() => {
        const count = Math.max(0, Math.floor(this.rows()));
        const pulse = this.pulseClass();
        return Array.from({ length: count }, (_, index) => {
            const isLast = count > 1 && index === count - 1;
            const width = isLast ? 'w-3/5' : 'w-full';
            return {
                index,
                widthClass: `h-3.5 rounded-pi-sm bg-pi-bg-muted ${width} ${pulse}`,
            };
        });
    });
}
