import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    TemplateRef,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { PI_LOADING_SIZE } from './loading.types';

const SPIN_PIXEL_SIZES: Record<PI_LOADING_SIZE, number> = {
    sm: 16,
    md: 24,
    lg: 36,
};

@Component({
    selector: 'pi-spin',
    imports: [IconComponent, NgTemplateOutlet],
    templateUrl: './spin.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class PiSpinComponent {
    readonly loading = input(true, { transform: booleanAttribute });
    readonly size = input<PI_LOADING_SIZE>('md');
    readonly tip = input<string>('');
    readonly defaultSrLabel = input<string>('Loading');
    readonly overlay = input(false, { transform: booleanAttribute });
    readonly icon = input<string | null>(null);
    readonly iconTemplate = input<TemplateRef<unknown> | null>(null);

    protected readonly hostClasses = computed(() =>
        this.overlay() ? 'pi-spin pi-spin--overlay' : 'pi-spin'
    );

    protected readonly spinnerSize = computed(() => SPIN_PIXEL_SIZES[this.size()]);
    protected readonly resolvedIcon = computed(() => this.icon() || 'loader-circle');
    protected readonly hasTip = computed(() => this.tip().length > 0);

    protected readonly indicatorClasses = computed(() =>
        this.overlay()
            ? 'pi-spin-indicator pi-spin-indicator--overlay'
            : 'pi-spin-indicator'
    );
}
