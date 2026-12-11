import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    TemplateRef,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { IconComponent } from 'pi/icon';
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
    readonly overlay = input(false, { transform: booleanAttribute });
    readonly icon = input<string | null>(null);
    readonly iconTemplate = input<TemplateRef<unknown> | null>(null);

    protected readonly hostClasses = computed(() =>
        this.overlay() ? 'relative block' : 'inline-flex flex-col items-center justify-center'
    );

    protected readonly spinnerSize = computed(() => SPIN_PIXEL_SIZES[this.size()]);
    protected readonly resolvedIcon = computed(() => this.icon() || 'loader-circle');
    protected readonly hasTip = computed(() => this.tip().length > 0);

    protected readonly indicatorClasses = computed(() =>
        this.overlay()
            ? 'absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 rounded-[inherit] bg-pi-surface/80 backdrop-blur-[1px]'
            : 'inline-flex flex-col items-center justify-center gap-2.5'
    );
}
