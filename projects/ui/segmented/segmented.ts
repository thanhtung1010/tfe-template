import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    model,
} from '@angular/core';
import { SvgLoaderComponent } from 'pi/svg-loader';
import { IPiSegmentedOption, PI_SEGMENTED_SIZE } from './segmented.types';

const TRACK_SIZE_CLASSES: Record<PI_SEGMENTED_SIZE, string> = {
    sm: 'h-8 p-0.5 text-xs',
    md: 'h-9 p-1 text-[13px]',
    lg: 'h-10 p-1 text-sm',
};

const ICON_SIZES: Record<PI_SEGMENTED_SIZE, number> = {
    sm: 14,
    md: 15,
    lg: 16,
};

@Component({
    selector: 'pi-segmented',
    imports: [SvgLoaderComponent],
    templateUrl: './segmented.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class PiSegmented {
    readonly options = input<readonly IPiSegmentedOption[]>([]);
    readonly value = model<string>('');
    readonly size = input<PI_SEGMENTED_SIZE>('md');
    readonly block = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });

    protected readonly hostClasses = computed(() =>
        this.block() ? 'block w-full' : 'inline-block'
    );

    protected readonly iconSize = computed(() => ICON_SIZES[this.size()]);

    protected readonly trackClasses = computed(() => {
        const sizeCls = TRACK_SIZE_CLASSES[this.size()];
        const widthCls = this.block() ? 'flex w-full' : 'inline-flex';
        return `${widthCls} items-center gap-1 rounded-pi-lg border border-pi-border bg-pi-bg-subtle ${sizeCls}`;
    });

    protected readonly resolvedValue = computed(() => {
        const cur = this.value();
        const opts = this.options();
        if (cur && opts.some((o) => o.value === cur)) return cur;
        return opts.find((o) => !o.disabled)?.value ?? opts[0]?.value ?? '';
    });

    protected readonly renderedOptions = computed(() => {
        const active = this.resolvedValue();
        const groupDisabled = this.disabled();
        const isBlock = this.block();

        return this.options().map((opt) => {
            const isDisabled = groupDisabled || Boolean(opt.disabled);
            const selected = opt.value === active;
            const padCls = opt.label ? 'px-3' : 'px-2.5';

            let cls = `inline-flex h-full items-center justify-center gap-1.5 rounded-pi-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pi-primary/30 ${padCls} `;
            if (isBlock) cls += 'flex-1 ';

            if (isDisabled) {
                cls += 'cursor-not-allowed text-pi-text-disabled ';
            } else if (selected) {
                cls += 'bg-pi-surface text-pi-text font-semibold border border-pi-border shadow-xs ';
            } else {
                cls += 'text-pi-text-secondary hover:text-pi-text cursor-pointer ';
            }

            return {
                ...opt,
                isDisabled,
                selected,
                classes: cls,
            };
        });
    });

    protected selectOption(val: string, isDisabled: boolean): void {
        if (isDisabled) return;
        this.value.set(val);
    }
}
