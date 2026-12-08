export interface IPiDescriptionItem {
    readonly label: string;
    readonly value: string;
    readonly span?: number;
}

export type PI_DESCRIPTIONS_LAYOUT = 'horizontal' | 'vertical';
export type PI_DESCRIPTIONS_COLUMN = 1 | 2 | 3;
