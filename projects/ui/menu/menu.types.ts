export type PI_MENU_MODE = 'vertical' | 'horizontal';

export interface IPiMenuItem {
    readonly key: string;
    readonly label: string;
    readonly icon?: string;
    readonly badge?: string;
    readonly disabled?: boolean;
    readonly children?: readonly IPiMenuItem[];
}
