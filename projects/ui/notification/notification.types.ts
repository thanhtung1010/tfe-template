export type PI_NOTIFICATION_TYPE = 'info' | 'success' | 'warning' | 'error';

export interface IPiNotificationOptions {
    readonly type?: PI_NOTIFICATION_TYPE;
    readonly title: string;
    readonly description?: string;
    readonly durationMs?: number;
    readonly actionText?: string;
    readonly onAction?: () => void;
}

export interface IPiNotificationItem extends IPiNotificationOptions {
    readonly id: number;
    readonly type: PI_NOTIFICATION_TYPE;
}
