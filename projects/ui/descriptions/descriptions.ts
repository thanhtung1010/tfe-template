import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { IconComponent } from 'pi/icon';
import {
    IPiDescriptionItem,
    PI_DESCRIPTIONS_COLUMN,
    PI_DESCRIPTIONS_LAYOUT,
} from './descriptions.types';

const COLUMN_CLASSES: Record<PI_DESCRIPTIONS_COLUMN, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

@Component({
    selector: 'pi-descriptions',
    imports: [IconComponent],
    templateUrl: './descriptions.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiDescriptions {
    readonly title = input<string>('');
    readonly items = input<readonly IPiDescriptionItem[]>([]);
    readonly bordered = input(false, { transform: booleanAttribute });
    readonly column = input<PI_DESCRIPTIONS_COLUMN>(2);
    readonly layout = input<PI_DESCRIPTIONS_LAYOUT>('horizontal');

    protected readonly isVertical = computed(() => this.layout() === 'vertical');

    protected readonly gridClasses = computed(() => {
        const cols = COLUMN_CLASSES[this.column()];
        if (this.bordered()) {
            return `grid ${cols} overflow-hidden rounded-pi-lg border border-pi-border bg-pi-border gap-px`;
        }
        return `grid ${cols} gap-4`;
    });

    protected readonly itemClasses = computed(() => {
        const dir = this.isVertical() ? 'flex-col' : 'flex-row items-stretch';
        const bg = this.bordered() ? 'bg-pi-surface' : '';
        return `flex ${dir} ${bg}`;
    });

    protected readonly labelClasses = computed(() => {
        if (this.bordered()) {
            return this.isVertical()
                ? 'flex items-center gap-1.5 bg-pi-bg-subtle px-3.5 py-2 text-xs font-medium text-pi-text-muted border-b border-pi-border'
                : 'flex w-32 shrink-0 items-center gap-1.5 bg-pi-bg-subtle px-3.5 py-2.5 text-[13px] font-medium text-pi-text-muted border-r border-pi-border';
        }
        return this.isVertical()
            ? 'flex items-center gap-1.5 text-xs font-medium text-pi-text-muted mb-1'
            : 'flex w-28 shrink-0 items-center gap-1.5 text-[13px] font-medium text-pi-text-muted';
    });

    protected readonly valueClasses = computed(() =>
        this.bordered()
            ? 'flex-1 px-3.5 py-2.5 text-[13px] font-medium text-pi-text'
            : 'flex-1 text-[13px] font-medium text-pi-text'
    );
}
