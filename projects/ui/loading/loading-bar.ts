import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_LOADING_SIZE } from './loading.types';

const TRACK_HEIGHT_CLASSES: Record<PI_LOADING_SIZE, string> = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
};

@Component({
    selector: 'pi-loading-bar',
    templateUrl: './loading-bar.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiLoadingBarComponent {
    readonly loading = input(true, { transform: booleanAttribute });
    readonly size = input<PI_LOADING_SIZE>('md');
    readonly tip = input<string>('');

    protected readonly hasTip = computed(() => this.tip().length > 0);

    protected readonly trackClasses = computed(
        () =>
            `w-full overflow-hidden rounded-full bg-pi-bg-subtle ${TRACK_HEIGHT_CLASSES[this.size()]}`
    );
}
