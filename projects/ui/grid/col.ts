import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    numberAttribute,
} from '@angular/core';
import { PI_COL_SIZE } from './grid.types';

type PI_RESPONSIVE_BREAKPOINT = 'sm' | 'md' | 'lg' | 'xl';

interface IResolvedColTrack {
    readonly span: number;
    readonly offset: number;
}

interface IResolvedBreakpointTrack extends IResolvedColTrack {
    readonly breakpoint: PI_RESPONSIVE_BREAKPOINT;
}

const BASE_COL_SPAN_CLASSES: Readonly<Record<number, string>> = {
    1: 'col-span-1',
    2: 'col-span-2',
    3: 'col-span-3',
    4: 'col-span-4',
    5: 'col-span-5',
    6: 'col-span-6',
    7: 'col-span-7',
    8: 'col-span-8',
    9: 'col-span-9',
    10: 'col-span-10',
    11: 'col-span-11',
    12: 'col-span-12',
    13: 'col-span-13',
    14: 'col-span-14',
    15: 'col-span-15',
    16: 'col-span-16',
    17: 'col-span-17',
    18: 'col-span-18',
    19: 'col-span-19',
    20: 'col-span-20',
    21: 'col-span-21',
    22: 'col-span-22',
    23: 'col-span-23',
    24: 'col-span-24',
};

const BREAKPOINT_COL_SPAN_CLASSES: Readonly<
    Record<PI_RESPONSIVE_BREAKPOINT, Readonly<Record<number, string>>>
> = {
    sm: {
        1: 'sm:col-span-1',
        2: 'sm:col-span-2',
        3: 'sm:col-span-3',
        4: 'sm:col-span-4',
        5: 'sm:col-span-5',
        6: 'sm:col-span-6',
        7: 'sm:col-span-7',
        8: 'sm:col-span-8',
        9: 'sm:col-span-9',
        10: 'sm:col-span-10',
        11: 'sm:col-span-11',
        12: 'sm:col-span-12',
        13: 'sm:col-span-13',
        14: 'sm:col-span-14',
        15: 'sm:col-span-15',
        16: 'sm:col-span-16',
        17: 'sm:col-span-17',
        18: 'sm:col-span-18',
        19: 'sm:col-span-19',
        20: 'sm:col-span-20',
        21: 'sm:col-span-21',
        22: 'sm:col-span-22',
        23: 'sm:col-span-23',
        24: 'sm:col-span-24',
    },
    md: {
        1: 'md:col-span-1',
        2: 'md:col-span-2',
        3: 'md:col-span-3',
        4: 'md:col-span-4',
        5: 'md:col-span-5',
        6: 'md:col-span-6',
        7: 'md:col-span-7',
        8: 'md:col-span-8',
        9: 'md:col-span-9',
        10: 'md:col-span-10',
        11: 'md:col-span-11',
        12: 'md:col-span-12',
        13: 'md:col-span-13',
        14: 'md:col-span-14',
        15: 'md:col-span-15',
        16: 'md:col-span-16',
        17: 'md:col-span-17',
        18: 'md:col-span-18',
        19: 'md:col-span-19',
        20: 'md:col-span-20',
        21: 'md:col-span-21',
        22: 'md:col-span-22',
        23: 'md:col-span-23',
        24: 'md:col-span-24',
    },
    lg: {
        1: 'lg:col-span-1',
        2: 'lg:col-span-2',
        3: 'lg:col-span-3',
        4: 'lg:col-span-4',
        5: 'lg:col-span-5',
        6: 'lg:col-span-6',
        7: 'lg:col-span-7',
        8: 'lg:col-span-8',
        9: 'lg:col-span-9',
        10: 'lg:col-span-10',
        11: 'lg:col-span-11',
        12: 'lg:col-span-12',
        13: 'lg:col-span-13',
        14: 'lg:col-span-14',
        15: 'lg:col-span-15',
        16: 'lg:col-span-16',
        17: 'lg:col-span-17',
        18: 'lg:col-span-18',
        19: 'lg:col-span-19',
        20: 'lg:col-span-20',
        21: 'lg:col-span-21',
        22: 'lg:col-span-22',
        23: 'lg:col-span-23',
        24: 'lg:col-span-24',
    },
    xl: {
        1: 'xl:col-span-1',
        2: 'xl:col-span-2',
        3: 'xl:col-span-3',
        4: 'xl:col-span-4',
        5: 'xl:col-span-5',
        6: 'xl:col-span-6',
        7: 'xl:col-span-7',
        8: 'xl:col-span-8',
        9: 'xl:col-span-9',
        10: 'xl:col-span-10',
        11: 'xl:col-span-11',
        12: 'xl:col-span-12',
        13: 'xl:col-span-13',
        14: 'xl:col-span-14',
        15: 'xl:col-span-15',
        16: 'xl:col-span-16',
        17: 'xl:col-span-17',
        18: 'xl:col-span-18',
        19: 'xl:col-span-19',
        20: 'xl:col-span-20',
        21: 'xl:col-span-21',
        22: 'xl:col-span-22',
        23: 'xl:col-span-23',
        24: 'xl:col-span-24',
    },
};

const BASE_COL_START_CLASSES: Readonly<Record<number, string>> = {
    1: 'col-start-1',
    2: 'col-start-2',
    3: 'col-start-3',
    4: 'col-start-4',
    5: 'col-start-5',
    6: 'col-start-6',
    7: 'col-start-7',
    8: 'col-start-8',
    9: 'col-start-9',
    10: 'col-start-10',
    11: 'col-start-11',
    12: 'col-start-12',
    13: 'col-start-13',
    14: 'col-start-14',
    15: 'col-start-15',
    16: 'col-start-16',
    17: 'col-start-17',
    18: 'col-start-18',
    19: 'col-start-19',
    20: 'col-start-20',
    21: 'col-start-21',
    22: 'col-start-22',
    23: 'col-start-23',
    24: 'col-start-24',
};

const BREAKPOINT_COL_START_CLASSES: Readonly<
    Record<PI_RESPONSIVE_BREAKPOINT, Readonly<Record<number, string>>>
> = {
    sm: {
        1: 'sm:col-start-1',
        2: 'sm:col-start-2',
        3: 'sm:col-start-3',
        4: 'sm:col-start-4',
        5: 'sm:col-start-5',
        6: 'sm:col-start-6',
        7: 'sm:col-start-7',
        8: 'sm:col-start-8',
        9: 'sm:col-start-9',
        10: 'sm:col-start-10',
        11: 'sm:col-start-11',
        12: 'sm:col-start-12',
        13: 'sm:col-start-13',
        14: 'sm:col-start-14',
        15: 'sm:col-start-15',
        16: 'sm:col-start-16',
        17: 'sm:col-start-17',
        18: 'sm:col-start-18',
        19: 'sm:col-start-19',
        20: 'sm:col-start-20',
        21: 'sm:col-start-21',
        22: 'sm:col-start-22',
        23: 'sm:col-start-23',
        24: 'sm:col-start-24',
    },
    md: {
        1: 'md:col-start-1',
        2: 'md:col-start-2',
        3: 'md:col-start-3',
        4: 'md:col-start-4',
        5: 'md:col-start-5',
        6: 'md:col-start-6',
        7: 'md:col-start-7',
        8: 'md:col-start-8',
        9: 'md:col-start-9',
        10: 'md:col-start-10',
        11: 'md:col-start-11',
        12: 'md:col-start-12',
        13: 'md:col-start-13',
        14: 'md:col-start-14',
        15: 'md:col-start-15',
        16: 'md:col-start-16',
        17: 'md:col-start-17',
        18: 'md:col-start-18',
        19: 'md:col-start-19',
        20: 'md:col-start-20',
        21: 'md:col-start-21',
        22: 'md:col-start-22',
        23: 'md:col-start-23',
        24: 'md:col-start-24',
    },
    lg: {
        1: 'lg:col-start-1',
        2: 'lg:col-start-2',
        3: 'lg:col-start-3',
        4: 'lg:col-start-4',
        5: 'lg:col-start-5',
        6: 'lg:col-start-6',
        7: 'lg:col-start-7',
        8: 'lg:col-start-8',
        9: 'lg:col-start-9',
        10: 'lg:col-start-10',
        11: 'lg:col-start-11',
        12: 'lg:col-start-12',
        13: 'lg:col-start-13',
        14: 'lg:col-start-14',
        15: 'lg:col-start-15',
        16: 'lg:col-start-16',
        17: 'lg:col-start-17',
        18: 'lg:col-start-18',
        19: 'lg:col-start-19',
        20: 'lg:col-start-20',
        21: 'lg:col-start-21',
        22: 'lg:col-start-22',
        23: 'lg:col-start-23',
        24: 'lg:col-start-24',
    },
    xl: {
        1: 'xl:col-start-1',
        2: 'xl:col-start-2',
        3: 'xl:col-start-3',
        4: 'xl:col-start-4',
        5: 'xl:col-start-5',
        6: 'xl:col-start-6',
        7: 'xl:col-start-7',
        8: 'xl:col-start-8',
        9: 'xl:col-start-9',
        10: 'xl:col-start-10',
        11: 'xl:col-start-11',
        12: 'xl:col-start-12',
        13: 'xl:col-start-13',
        14: 'xl:col-start-14',
        15: 'xl:col-start-15',
        16: 'xl:col-start-16',
        17: 'xl:col-start-17',
        18: 'xl:col-start-18',
        19: 'xl:col-start-19',
        20: 'xl:col-start-20',
        21: 'xl:col-start-21',
        22: 'xl:col-start-22',
        23: 'xl:col-start-23',
        24: 'xl:col-start-24',
    },
};

function clampSpan(value: number): number {
    if (Number.isNaN(value)) return 24;
    return Math.min(24, Math.max(1, Math.round(value)));
}

function clampOffset(value: number, span: number): number {
    if (Number.isNaN(value)) return 0;
    return Math.min(24 - span, Math.max(0, Math.round(value)));
}

function applyColSize(current: IResolvedColTrack, size: PI_COL_SIZE | undefined): IResolvedColTrack {
    if (size === undefined) {
        return current;
    }
    if (typeof size === 'number') {
        const nextSpan = clampSpan(size);
        return {
            span: nextSpan,
            offset: clampOffset(current.offset, nextSpan),
        };
    }
    const nextSpan = size.span !== undefined ? clampSpan(size.span) : current.span;
    const rawOffset = size.offset !== undefined ? size.offset : current.offset;
    return {
        span: nextSpan,
        offset: clampOffset(rawOffset, nextSpan),
    };
}

@Component({
    selector: 'pi-col',
    templateUrl: './col.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class ColComponent {
    readonly span = input(24, { transform: numberAttribute });
    readonly offset = input(0, { transform: numberAttribute });

    readonly xs = input<PI_COL_SIZE | undefined>(undefined);
    readonly sm = input<PI_COL_SIZE | undefined>(undefined);
    readonly md = input<PI_COL_SIZE | undefined>(undefined);
    readonly lg = input<PI_COL_SIZE | undefined>(undefined);
    readonly xl = input<PI_COL_SIZE | undefined>(undefined);

    private readonly _resolvedCascade = computed(() => {
        const initialSpan = clampSpan(this.span());
        const initialOffset = clampOffset(this.offset(), initialSpan);
        const base = applyColSize({ span: initialSpan, offset: initialOffset }, this.xs());

        const entries: ReadonlyArray<readonly [PI_RESPONSIVE_BREAKPOINT, PI_COL_SIZE | undefined]> = [
            ['sm', this.sm()],
            ['md', this.md()],
            ['lg', this.lg()],
            ['xl', this.xl()],
        ];

        const breakpoints: IResolvedBreakpointTrack[] = [];
        let cursor = base;

        for (const [bp, value] of entries) {
            if (value !== undefined) {
                cursor = applyColSize(cursor, value);
                breakpoints.push({
                    breakpoint: bp,
                    span: cursor.span,
                    offset: cursor.offset,
                });
            }
        }

        return { base, breakpoints };
    });

    protected readonly hasOffset = computed(() => {
        const { base, breakpoints } = this._resolvedCascade();
        return base.offset > 0 || breakpoints.some((bp) => bp.offset > 0);
    });

    protected readonly hostClasses = computed(() => {
        const { base, breakpoints } = this._resolvedCascade();
        const useSubgrid = this.hasOffset();

        const classes: string[] = [
            useSubgrid ? 'grid min-w-0 grid-cols-subgrid' : 'block min-w-0',
            BASE_COL_SPAN_CLASSES[base.span + base.offset],
        ];

        for (const bp of breakpoints) {
            classes.push(BREAKPOINT_COL_SPAN_CLASSES[bp.breakpoint][bp.span + bp.offset]);
        }

        return classes.join(' ');
    });

    protected readonly innerClasses = computed(() => {
        if (!this.hasOffset()) {
            return 'contents';
        }

        const { base, breakpoints } = this._resolvedCascade();
        const classes: string[] = [
            'min-w-0 [grid-column-end:-1]',
            BASE_COL_START_CLASSES[base.offset + 1],
        ];

        for (const bp of breakpoints) {
            classes.push(BREAKPOINT_COL_START_CLASSES[bp.breakpoint][bp.offset + 1]);
        }

        return classes.join(' ');
    });
}
