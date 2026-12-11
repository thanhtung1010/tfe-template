export type PI_ROW_GUTTER = number | readonly [number, number];

export type PI_ROW_ALIGN = 'top' | 'middle' | 'bottom' | 'stretch';

export type PI_ROW_JUSTIFY = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

export interface IPiColBreakpoint {
    readonly span?: number;
    readonly offset?: number;
}

export type PI_COL_SIZE = number | IPiColBreakpoint;
