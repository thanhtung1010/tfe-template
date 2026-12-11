import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_LOADING_SIZE } from './loading.types';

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
        this.block() ? 'pi-skeleton-inline pi-skeleton-inline--block' : 'pi-skeleton-inline'
    );

    protected readonly classes = computed(() => {
        const width = this.block() ? 'pi-skeleton-input--block' : '';
        const surface = this.active() ? 'pi-skeleton' : 'pi-skeleton-static';
        return `pi-skeleton-input pi-skeleton-input--${this.size()} ${width} ${surface}`.trim();
    });
}
