export type PI_OVERLAY_PLACEMENT =
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'top-start'
    | 'top-end'
    | 'bottom-start'
    | 'bottom-end';

export interface IOverlayPosition {
    readonly top: number;
    readonly left: number;
    readonly placement: PI_OVERLAY_PLACEMENT;
    readonly transformOrigin: string;
    readonly axis: 'x' | 'y';
}

export interface IOverlayDismissOptions {
    readonly panelEl: HTMLElement;
    readonly triggerEl?: HTMLElement | null;
    readonly closeOnOutsideClick?: boolean;
    readonly closeOnEscape?: boolean;
    readonly onDismiss: () => void;
}
