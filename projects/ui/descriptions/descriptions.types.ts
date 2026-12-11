export type PI_DESCRIPTIONS_ICON_POSITION = 'prefix' | 'suffix';

export interface IPiDescriptionItem {
    readonly label: string;
    readonly value: string;
    readonly span?: number;
    readonly icon?: string;
    readonly iconPosition?: PI_DESCRIPTIONS_ICON_POSITION;
}

export type PI_DESCRIPTIONS_LAYOUT = 'horizontal' | 'vertical';
export type PI_DESCRIPTIONS_COLUMN = 1 | 2 | 3;
