export type PI_MESSAGE_TYPE = 'info' | 'success' | 'warning' | 'error' | 'loading';

export type PiToastPlacement =
    | 'top'
    | 'top-left'
    | 'top-right'
    | 'bottom'
    | 'bottom-left'
    | 'bottom-right';

export type PiToastCloseReason = 'timeout' | 'manual';

export interface IPiMessageArgs {
    readonly placement?: PiToastPlacement;
    readonly duration?: number;
    readonly closable?: boolean;
}

export interface IPiMessageItem {
    readonly id: number;
    readonly type: PI_MESSAGE_TYPE;
    readonly content: string;
    readonly placement: PiToastPlacement;
    readonly closable: boolean;
}
