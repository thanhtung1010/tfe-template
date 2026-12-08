export type PI_MESSAGE_TYPE = 'info' | 'success' | 'warning' | 'error' | 'loading';

export interface IPiMessageItem {
    readonly id: number;
    readonly type: PI_MESSAGE_TYPE;
    readonly content: string;
}
