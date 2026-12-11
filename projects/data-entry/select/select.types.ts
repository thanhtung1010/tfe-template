export type PI_SELECT_SIZE = 'sm' | 'md' | 'lg';

export interface IPiSelectOption {
    readonly value: string;
    readonly label: string;
    readonly disabled?: boolean;
}
