export type PI_TIMELINE_TONE = 'primary' | 'success' | 'warning' | 'error' | 'neutral';

export interface IPiTimelineItem {
    readonly title: string;
    readonly timestamp?: string;
    readonly description?: string;
    readonly tone?: PI_TIMELINE_TONE;
    readonly icon?: string;
}
