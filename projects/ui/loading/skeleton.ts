import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    numberAttribute,
} from '@angular/core';
import { IPiLoadingSkeletonRow, PI_LOADING_SIZE } from './loading.types';

@Component({
    selector: 'pi-skeleton',
    templateUrl: './skeleton.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-skeleton-host',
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
        () => `pi-skeleton-avatar pi-skeleton-avatar--${this.avatarSize()} ${this.surfaceClass()}`
    );

    protected readonly titleClasses = computed(
        () => `pi-skeleton-title ${this.surfaceClass()}`
    );

    protected readonly rowItems = computed<readonly IPiLoadingSkeletonRow[]>(() => {
        const count = Math.max(0, Math.floor(this.rows()));
        const surface = this.surfaceClass();
        return Array.from({ length: count }, (_, index) => {
            const isLast = count > 1 && index === count - 1;
            const width = isLast ? 'pi-skeleton-row--short' : 'pi-skeleton-row--full';
            return {
                index,
                classes: `pi-skeleton-row ${width} ${surface}`,
            };
        });
    });
}
