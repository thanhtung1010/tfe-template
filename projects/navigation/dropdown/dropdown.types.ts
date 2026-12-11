export interface IPiDropdownItem {
    readonly key: string;
    readonly label: string;
    readonly icon?: string;
    readonly shortcut?: string;
    readonly disabled?: boolean;
    readonly danger?: boolean;
    readonly dividerBefore?: boolean;
}
