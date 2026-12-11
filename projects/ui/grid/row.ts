import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from '@angular/core';
import { PI_ROW_ALIGN, PI_ROW_GUTTER, PI_ROW_JUSTIFY } from './grid.types';

const ROW_ALIGN_CLASSES: Record<PI_ROW_ALIGN, string> = {
    top: 'pi-row--align-top',
    middle: 'pi-row--align-middle',
    bottom: 'pi-row--align-bottom',
    stretch: 'pi-row--align-stretch',
};

const ROW_JUSTIFY_CLASSES: Record<PI_ROW_JUSTIFY, string> = {
    start: 'pi-row--justify-start',
    center: 'pi-row--justify-center',
    end: 'pi-row--justify-end',
    between: 'pi-row--justify-between',
    around: 'pi-row--justify-around',
    evenly: 'pi-row--justify-evenly',
};

@Component({
    selector: 'pi-row',
    templateUrl: './row.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
        '[style.column-gap.px]': 'columnGap()',
        '[style.row-gap.px]': 'rowGap()',
    },
})
export class RowComponent {
    readonly gutter = input<PI_ROW_GUTTER>(0);
    readonly align = input<PI_ROW_ALIGN>('top');
    readonly justify = input<PI_ROW_JUSTIFY>('start');

    protected readonly columnGap = computed(() => {
        const value = this.gutter();
        if (Array.isArray(value)) {
            return Math.max(0, value[0]);
        }
        return Math.max(0, typeof value === 'number' ? value : 0);
    });

    protected readonly rowGap = computed(() => {
        const value = this.gutter();
        if (Array.isArray(value)) {
            return Math.max(0, value[1]);
        }
        return 0;
    });

    protected readonly hostClasses = computed(() =>
        [
            'pi-row',
            ROW_ALIGN_CLASSES[this.align()],
            ROW_JUSTIFY_CLASSES[this.justify()],
        ].join(' ')
    );
}
