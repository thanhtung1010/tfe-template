import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    afterRenderEffect,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    signal,
    viewChild,
    viewChildren,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { IPiTimelineItem, PI_TIMELINE_STATUS, PI_TIMELINE_TONE } from './timeline.types';

@Component({
    selector: 'pi-timeline',
    imports: [IconComponent],
    templateUrl: './timeline.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-timeline-host',
    },
})
export class PiTimeline {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly items = input<readonly IPiTimelineItem[]>([]);
    readonly animated = input(true, { transform: booleanAttribute });

    protected readonly timelineListRef = viewChild<ElementRef<HTMLElement>>('timelineListRef');
    protected readonly nodeMarkers = viewChildren<ElementRef<HTMLElement>>('nodeMarker');

    protected readonly activeProcessIndex = computed(() =>
        this.items().findIndex((item) => item.status === 'process')
    );

    protected readonly activeIndicator = signal<{
        left: number;
        top: number;
        size: number;
        ready: boolean;
    }>({
        left: 0,
        top: 0,
        size: 20,
        ready: false,
    });
    private readonly _indicatorTransitionEnabled = signal(false);

    protected readonly activeIndicatorClasses = computed(() =>
        this.animated() && this._indicatorTransitionEnabled()
            ? 'pi-timeline-indicator pi-timeline-indicator--animated'
            : 'pi-timeline-indicator'
    );

    protected readonly activeIndicatorTransform = computed(() => {
        const rect = this.activeIndicator();
        return `translate(${rect.left}px, ${rect.top}px)`;
    });

    protected readonly renderedItems = computed(() => {
        const list = this.items();

        return list.map((item, idx) => {
            const status = item.status;
            const tone: PI_TIMELINE_TONE = item.tone ?? 'primary';
            const stateClass = status
                ? `pi-timeline-node--status-${status}`
                : `pi-timeline-node--tone-${tone}`;

            return {
                ...item,
                isLast: idx === list.length - 1,
                dotClasses: `pi-timeline-dot ${stateClass}`,
                iconWrapClasses: `pi-timeline-icon-wrap ${stateClass}`,
                railClasses:
                    status === 'finish'
                        ? 'pi-timeline-rail pi-timeline-rail--finish'
                        : 'pi-timeline-rail',
            };
        });
    });

    constructor() {
        afterRenderEffect(() => {
            this.activeProcessIndex();
            this.items();
            this._updateActiveIndicator();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const listEl = this.timelineListRef()?.nativeElement;
            if (!listEl) return;

            const observer = new ResizeObserver(() => this._updateActiveIndicator());
            observer.observe(listEl);
            onCleanup(() => observer.disconnect());
        });
    }

    private _updateActiveIndicator(): void {
        const listEl = this.timelineListRef()?.nativeElement;
        const idx = this.activeProcessIndex();
        const markerEl = idx >= 0 ? this.nodeMarkers()[idx]?.nativeElement : undefined;

        if (!listEl || !markerEl) {
            this.activeIndicator.update((prev) => ({ ...prev, ready: false }));
            return;
        }

        const wasReady = this.activeIndicator().ready;
        const listRect = listEl.getBoundingClientRect();
        const markerRect = markerEl.getBoundingClientRect();
        const size = Math.max(markerRect.width, markerRect.height) + 10;
        const left = markerRect.left - listRect.left + markerRect.width / 2 - size / 2;
        const top = markerRect.top - listRect.top + markerRect.height / 2 - size / 2;

        this.activeIndicator.set({
            left,
            top,
            size,
            ready: true,
        });

        if (!wasReady && this._isBrowser) {
            requestAnimationFrame(() => {
                this._indicatorTransitionEnabled.set(true);
            });
        }
    }
}
