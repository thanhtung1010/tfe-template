export interface IPiTreeNode {
    readonly key: string;
    readonly title: string;
    readonly icon?: string;
    readonly disabled?: boolean;
    readonly children?: readonly IPiTreeNode[];
}
