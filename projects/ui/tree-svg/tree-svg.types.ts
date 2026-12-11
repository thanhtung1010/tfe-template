export type PI_TREE_SVG_ORIENTATION = 'vertical' | 'horizontal';

export interface IPiTreeSvgNode<T = unknown> {
    readonly id: string;
    readonly label: string;
    readonly subtitle?: string;
    readonly badge?: string;
    readonly status?: string;
    readonly avatar?: string;
    readonly data?: T;
    readonly nodeClass?: string;
    readonly children?: readonly IPiTreeSvgNode<T>[];
}

export interface IPiTreeSvgNodeTemplateContext<T = unknown> {
    readonly $implicit: IPiTreeSvgNode<T>;
    readonly hovered: boolean;
    readonly selected: boolean;
}
