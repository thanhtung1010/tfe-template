import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import {
    PI_FLEX_ALIGN,
    PI_FLEX_GAP,
    PI_FLEX_GAP_PRESET,
    PI_FLEX_JUSTIFY,
    PI_FLEX_WRAP,
} from './flex.types';

const JUSTIFY_CLASSES: Record<PI_FLEX_JUSTIFY, string> = {
    start: 'pi-flex--justify-start',
    center: 'pi-flex--justify-center',
    end: 'pi-flex--justify-end',
    between: 'pi-flex--justify-between',
    'space-between': 'pi-flex--justify-between',
    around: 'pi-flex--justify-around',
    evenly: 'pi-flex--justify-evenly',
};

const ALIGN_CLASSES: Record<PI_FLEX_ALIGN, string> = {
    start: 'pi-flex--align-start',
    center: 'pi-flex--align-center',
    end: 'pi-flex--align-end',
    stretch: 'pi-flex--align-stretch',
    baseline: 'pi-flex--align-baseline',
};

const GAP_PRESET_CLASSES: Record<PI_FLEX_GAP_PRESET, string> = {
    sm: 'pi-flex--gap-sm',
    md: 'pi-flex--gap-md',
    lg: 'pi-flex--gap-lg',
};

function transformGap(value: unknown): PI_FLEX_GAP {
    if (value === 'sm' || value === 'md' || value === 'lg') return value;
    if (typeof value === 'number' && !Number.isNaN(value)) return value;
    if (typeof value === 'string' && value.trim().length > 0) {
        const parsed = Number(value);
        if (!Number.isNaN(parsed)) return parsed;
    }
    return 'md';
}

function transformWrap(value: unknown): PI_FLEX_WRAP {
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === 'nowrap' || value === 'wrap' || value === 'wrap-reverse') return value;
    return false;
}

@Component({
    selector: 'pi-flex',
    templateUrl: './flex.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
        '[style.gap]': 'customGapStyle()',
    },
})
export class FlexComponent {
    readonly vertical = input(false, { transform: booleanAttribute });
    readonly reverse = input(false, { transform: booleanAttribute });
    readonly justify = input<PI_FLEX_JUSTIFY>('start');
    readonly align = input<PI_FLEX_ALIGN>('stretch');
    readonly gap = input<PI_FLEX_GAP, unknown>('md', { transform: transformGap });
    readonly wrap = input<PI_FLEX_WRAP, unknown>(false, { transform: transformWrap });

    protected readonly customGapStyle = computed<string | null>(() => {
        const gap = this.gap();
        return typeof gap === 'number' ? `${gap}px` : null;
    });

    protected readonly hostClasses = computed(() => {
        const vertical = this.vertical();
        const reverse = this.reverse();
        const directionClass = vertical
            ? reverse
                ? 'pi-flex--col-reverse'
                : 'pi-flex--col'
            : reverse
              ? 'pi-flex--row-reverse'
              : 'pi-flex--row';

        const wrap = this.wrap();
        const wrapClass =
            wrap === true || wrap === 'wrap'
                ? 'pi-flex--wrap'
                : wrap === 'wrap-reverse'
                  ? 'pi-flex--wrap-reverse'
                  : 'pi-flex--nowrap';

        const gap = this.gap();
        const gapClass = typeof gap === 'string' ? GAP_PRESET_CLASSES[gap] : '';

        return [
            'pi-flex',
            directionClass,
            JUSTIFY_CLASSES[this.justify()],
            ALIGN_CLASSES[this.align()],
            wrapClass,
            gapClass,
        ]
            .filter(Boolean)
            .join(' ');
    });
}
