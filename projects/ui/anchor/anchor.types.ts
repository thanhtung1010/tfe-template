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
    readonly linkClasses: string;
    readonly railClasses: string;
}
