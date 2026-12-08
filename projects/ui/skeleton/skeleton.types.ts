export type PI_SKELETON_SIZE = 'sm' | 'md' | 'lg';
export type PI_SKELETON_SHAPE = 'circle' | 'square';

export interface ISkeletonRow {
    readonly index: number;
    readonly widthClass: string;
}
