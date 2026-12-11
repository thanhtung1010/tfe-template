import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    numberAttribute,
} from '@angular/core';
import { IPiLoadingSkeletonRow, PI_LOADING_SIZE } from './loading.types';

const AVATAR_SIZE_CLASSES: Record<PI_LOADING_SIZE, string> = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
};

@Component({
    selector: 'pi-skeleton',
    templateUrl: './skeleton.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiSkeletonComponent {
    readonly loading = input(true, { transform: booleanAttribute });
    readonly rows = input(3, { transform: numberAttribute });
    readonly avatar = input(false, { transform: booleanAttribute });
    readonly avatarSize = input<PI_LOADING_SIZE>('md');
    readonly title = input(true, { transform: booleanAttribute });
    readonly active = input(false, { transform: booleanAttribute });

    protected readonly surfaceClass = computed(() =>
        this.active() ? 'pi-skeleton' : 'pi-skeleton-static'
    );

    protected readonly avatarClasses = computed(
        () =>
            `shrink-0 rounded-full ${AVATAR_SIZE_CLASSES[this.avatarSize()]} ${this.surfaceClass()}`
    );

    protected readonly titleClasses = computed(
        () => `h-4 w-2/5 rounded-md ${this.surfaceClass()}`
    );

    protected readonly rowItems = computed<readonly IPiLoadingSkeletonRow[]>(() => {
        const count = Math.max(0, Math.floor(this.rows()));
        const surface = this.surfaceClass();
        return Array.from({ length: count }, (_, index) => {
            const isLast = count > 1 && index === count - 1;
            const width = isLast ? 'w-3/5' : 'w-full';
            return {
                index,
                classes: `h-3.5 rounded-md ${width} ${surface}`,
            };
        });
    });
}
