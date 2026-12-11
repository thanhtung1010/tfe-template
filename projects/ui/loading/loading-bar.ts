import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_LOADING_SIZE } from './loading.types';

@Component({
    selector: 'pi-loading-bar',
    templateUrl: './loading-bar.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-loading-bar',
    },
})
export class PiLoadingBarComponent {
    readonly loading = input(true, { transform: booleanAttribute });
    readonly size = input<PI_LOADING_SIZE>('md');
    readonly tip = input<string>('');

    protected readonly hasTip = computed(() => this.tip().length > 0);

    protected readonly trackClasses = computed(
        () => `pi-loading-bar-track pi-loading-bar-track--${this.size()}`
    );
}
