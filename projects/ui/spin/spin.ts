import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';
import { IconComponent } from 'pi/icon';
import { PI_SPIN_SIZE } from './spin.types';

const SPIN_PIXEL_SIZES: Record<PI_SPIN_SIZE, number> = {
    sm: 16,
    md: 24,
    lg: 36,
};

@Component({
    selector: 'pi-spin',
    imports: [IconComponent],
    templateUrl: './spin.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class SpinComponent {

    readonly size = input<PI_SPIN_SIZE>('md');
    readonly tip = input<string>('');
    readonly spinning = input(true, { transform: booleanAttribute });
    readonly overlay = input(false, { transform: booleanAttribute });

    protected readonly hostClasses = computed(() =>
        this.overlay() ? 'relative block' : 'inline-flex flex-col items-center justify-center'
    );

    protected readonly spinnerSize = computed(() => SPIN_PIXEL_SIZES[this.size()]);

    protected readonly hasTip = computed(() => this.tip().length > 0);

    protected readonly indicatorClasses = computed(() =>
        this.overlay()
            ? 'absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 rounded-[inherit] bg-pi-surface/80 backdrop-blur-[1px]'
            : 'inline-flex flex-col items-center justify-center gap-2.5'
    );
}
