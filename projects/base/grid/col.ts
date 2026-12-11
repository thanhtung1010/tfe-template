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
        '[style.--pi-col-span]': 'baseSpan()',
        '[style.--pi-col-span-sm]': 'smSpan()',
        '[style.--pi-col-span-md]': 'mdSpan()',
        '[style.--pi-col-span-lg]': 'lgSpan()',
        '[style.--pi-col-span-xl]': 'xlSpan()',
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

        const breakpoints = new Map<PI_RESPONSIVE_BREAKPOINT, IResolvedColTrack>();
        let cursor = base;

        for (const [bp, value] of entries) {
            if (value !== undefined) {
                cursor = applyColSize(cursor, value);
                breakpoints.set(bp, { span: cursor.span, offset: cursor.offset });
            }
        }

        return { base, breakpoints };
    });

    protected readonly hasOffset = computed(() => {
        const { base, breakpoints } = this._resolvedCascade();
        if (base.offset > 0) return true;
        for (const bp of breakpoints.values()) {
            if (bp.offset > 0) return true;
        }
        return false;
    });

    protected readonly baseSpan = computed(() => this._resolvedCascade().base.span + this._resolvedCascade().base.offset);
    protected readonly smSpan = computed(() => {
        const bp = this._resolvedCascade().breakpoints.get('sm');
        return bp ? bp.span + bp.offset : null;
    });
    protected readonly mdSpan = computed(() => {
        const bp = this._resolvedCascade().breakpoints.get('md');
        return bp ? bp.span + bp.offset : null;
    });
    protected readonly lgSpan = computed(() => {
        const bp = this._resolvedCascade().breakpoints.get('lg');
        return bp ? bp.span + bp.offset : null;
    });
    protected readonly xlSpan = computed(() => {
        const bp = this._resolvedCascade().breakpoints.get('xl');
        return bp ? bp.span + bp.offset : null;
    });

    protected readonly baseStart = computed(() =>
        this.hasOffset() ? this._resolvedCascade().base.offset + 1 : null
    );
    protected readonly smStart = computed(() => {
        if (!this.hasOffset()) return null;
        const bp = this._resolvedCascade().breakpoints.get('sm');
        return bp ? bp.offset + 1 : null;
    });
    protected readonly mdStart = computed(() => {
        if (!this.hasOffset()) return null;
        const bp = this._resolvedCascade().breakpoints.get('md');
        return bp ? bp.offset + 1 : null;
    });
    protected readonly lgStart = computed(() => {
        if (!this.hasOffset()) return null;
        const bp = this._resolvedCascade().breakpoints.get('lg');
        return bp ? bp.offset + 1 : null;
    });
    protected readonly xlStart = computed(() => {
        if (!this.hasOffset()) return null;
        const bp = this._resolvedCascade().breakpoints.get('xl');
        return bp ? bp.offset + 1 : null;
    });

    protected readonly hostClasses = computed(() => {
        const { breakpoints } = this._resolvedCascade();
        const classes = ['pi-col', this.hasOffset() ? 'pi-col--subgrid' : 'pi-col--block'];
        for (const bp of breakpoints.keys()) {
            classes.push(`pi-col--has-${bp}`);
        }
        return classes.join(' ');
    });

    protected readonly innerClasses = computed(() => {
        if (!this.hasOffset()) {
            return 'pi-col-inner--contents';
        }
        const { breakpoints } = this._resolvedCascade();
        const classes = ['pi-col-inner--offset'];
        for (const bp of breakpoints.keys()) {
            classes.push(`pi-col-inner--has-${bp}`);
        }
        return classes.join(' ');
    });
}
