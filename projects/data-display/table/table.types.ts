export type PI_TABLE_SORT_DIR = 'asc' | 'desc' | null;
export type PI_TABLE_SORT_DIRECTION = 'asc' | 'desc';
export type PI_TABLE_FIXED_POS = 'left' | 'right';

export interface IPiTableSort {
    readonly key: string;
    readonly direction: PI_TABLE_SORT_DIRECTION;
}

export interface IPiTableColumn {
    readonly key: string;
    readonly title: string;
    readonly sortable?: boolean;
    readonly width?: string;
    readonly fixed?: PI_TABLE_FIXED_POS;
}
