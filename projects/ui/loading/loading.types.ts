export type PI_LOADING_TYPE = 'spin' | 'skeleton' | 'progress';
export type PI_LOADING_SIZE = 'sm' | 'md' | 'lg';
export type PI_LOADING_STATUS = 'default' | 'success' | 'error';
export type PI_SKELETON_SHAPE = 'circle' | 'square';

export interface IPiLoadingSkeletonRow {
    readonly index: number;
    readonly classes: string;
}
