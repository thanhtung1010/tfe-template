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
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    'space-between': 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly',
};

const ALIGN_CLASSES: Record<PI_FLEX_ALIGN, string> = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
    baseline: 'items-baseline',
};

const GAP_PRESET_CLASSES: Record<PI_FLEX_GAP_PRESET, string> = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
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
                ? 'flex-col-reverse'
                : 'flex-col'
            : reverse
              ? 'flex-row-reverse'
              : 'flex-row';

        const wrap = this.wrap();
        const wrapClass =
            wrap === true || wrap === 'wrap'
                ? 'flex-wrap'
                : wrap === 'wrap-reverse'
                  ? 'flex-wrap-reverse'
                  : 'flex-nowrap';

        const gap = this.gap();
        const gapClass = typeof gap === 'string' ? GAP_PRESET_CLASSES[gap] : '';

        return [
            'flex',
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
