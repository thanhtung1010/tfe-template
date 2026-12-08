import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SvgLoaderComponent } from 'pi/svg-loader';
import { IPiTimelineItem, PI_TIMELINE_TONE } from './timeline.types';

const DOT_TONE_CLASSES: Record<PI_TIMELINE_TONE, string> = {
    primary: 'bg-pi-primary',
    success: 'bg-pi-success',
    warning: 'bg-pi-warning',
    error: 'bg-pi-error',
    neutral: 'bg-pi-border-strong',
};

const ICON_TONE_CLASSES: Record<PI_TIMELINE_TONE, string> = {
    primary: 'border-pi-sweet-border bg-pi-sweet text-pi-primary',
    success: 'border-pi-success-border bg-pi-success-bg text-pi-success',
    warning: 'border-pi-warning-border bg-pi-warning-bg text-pi-warning',
    error: 'border-pi-error-border bg-pi-error-bg text-pi-error',
    neutral: 'border-pi-border bg-pi-bg-subtle text-pi-text-secondary',
};

@Component({
    selector: 'pi-timeline',
    imports: [SvgLoaderComponent],
    templateUrl: './timeline.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiTimeline {
    readonly items = input<readonly IPiTimelineItem[]>([]);

    protected readonly renderedItems = computed(() => {
        const list = this.items();
        return list.map((item, idx) => {
            const tone: PI_TIMELINE_TONE = item.tone ?? 'primary';
            return {
                ...item,
                isLast: idx === list.length - 1,
                dotClasses: `mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${DOT_TONE_CLASSES[tone]}`,
                iconWrapClasses: `flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${ICON_TONE_CLASSES[tone]}`,
            };
        });
    });
}
