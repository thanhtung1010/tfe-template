export type PI_TIMELINE_TONE = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type PI_TIMELINE_STATUS = 'wait' | 'process' | 'finish' | 'error';

export interface IPiTimelineItem {
    readonly title: string;
    readonly timestamp?: string;
    readonly description?: string;
    readonly tone?: PI_TIMELINE_TONE;
    readonly status?: PI_TIMELINE_STATUS;
    readonly icon?: string;
}
