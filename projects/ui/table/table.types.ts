export interface IPiTableColumn {
    readonly key: string;
    readonly title: string;
    readonly sortable?: boolean;
    readonly width?: string;
}

export type PI_TABLE_SORT_DIR = 'asc' | 'desc' | null;
