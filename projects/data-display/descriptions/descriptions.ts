import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import {
    IPiDescriptionItem,
    PI_DESCRIPTIONS_COLUMN,
    PI_DESCRIPTIONS_LAYOUT,
} from './descriptions.types';

@Component({
    selector: 'pi-descriptions',
    imports: [IconComponent],
    templateUrl: './descriptions.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-descriptions-host',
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
        const classes = ['pi-descriptions-grid', `pi-descriptions-grid--cols-${this.column()}`];
        if (this.bordered()) classes.push('pi-descriptions-grid--bordered');
        if (this.isVertical()) classes.push('pi-descriptions-grid--vertical');
        return classes.join(' ');
    });

    protected readonly itemClasses = computed(() => 'pi-descriptions-item');

    protected readonly labelClasses = computed(() => 'pi-descriptions-label');

    protected readonly valueClasses = computed(() => 'pi-descriptions-value');
}
