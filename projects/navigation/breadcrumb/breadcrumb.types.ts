export interface IBreadcrumbItem {
    readonly label: string;
    readonly href?: string;
    readonly routerLink?: string | readonly unknown[];
    readonly icon?: string;
    readonly disabled?: boolean;
}

export type PI_BREADCRUMB_SEPARATOR = '/' | 'chevron' | string;
