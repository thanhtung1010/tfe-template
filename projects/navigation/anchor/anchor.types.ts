export type PI_ANCHOR_DIRECTION = 'vertical' | 'horizontal';
export type PI_ANCHOR_VARIANT = 'line' | 'pill' | 'dot';

export interface IPiAnchorItem {
    readonly key: string;
    readonly title: string;
    readonly href: string;
    readonly children?: readonly IPiAnchorItem[];
}

export interface IPiAnchorFlatItem {
    readonly key: string;
    readonly title: string;
    readonly href: string;
    readonly depth: number;
    readonly active: boolean;
    readonly itemClasses: string;
    readonly linkClasses: string;
}
