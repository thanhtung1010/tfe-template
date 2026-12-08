export type PI_SEGMENTED_SIZE = 'sm' | 'md' | 'lg';

export interface IPiSegmentedOption {
    readonly value: string;
    readonly label?: string;
    readonly icon?: string;
    readonly disabled?: boolean;
}
