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
import { IconComponent } from 'pi/icon';
import { IPiTimelineItem, PI_TIMELINE_STATUS, PI_TIMELINE_TONE } from './timeline.types';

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

const DOT_STATUS_CLASSES: Record<PI_TIMELINE_STATUS, string> = {
    finish: 'bg-pi-primary',
    process: 'bg-pi-primary scale-115',
    error: 'bg-pi-error',
    wait: 'bg-pi-border-strong',
};

const ICON_STATUS_CLASSES: Record<PI_TIMELINE_STATUS, string> = {
    finish: 'border-pi-primary bg-pi-primary text-white',
    process: 'border-pi-primary bg-pi-sweet text-pi-primary',
    error: 'border-pi-error-border bg-pi-error-bg text-pi-error',
    wait: 'border-pi-border bg-pi-bg-subtle text-pi-text-muted',
};

@Component({
    selector: 'pi-timeline',
    imports: [IconComponent],
    templateUrl: './timeline.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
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

    protected readonly activeIndicatorClasses = computed(() => {
        const base =
            'pointer-events-none absolute top-0 left-0 rounded-full bg-pi-primary/15 ring-2 ring-pi-primary/35';
        const transition =
            this.animated() && this._indicatorTransitionEnabled()
                ? 'transition-[transform,width,height,opacity] duration-250 ease-out motion-reduce:transition-none'
                : 'transition-none';
        return `${base} ${transition}`;
    });

    protected readonly activeIndicatorTransform = computed(() => {
        const rect = this.activeIndicator();
        return `translate(${rect.left}px, ${rect.top}px)`;
    });

    protected readonly renderedItems = computed(() => {
        const list = this.items();
        const transition = this.animated()
            ? 'transition-[background-color,border-color,color,transform] duration-200 ease-out motion-reduce:transition-none'
            : 'transition-none';

        return list.map((item, idx) => {
            const status = item.status;
            const tone: PI_TIMELINE_TONE = item.tone ?? 'primary';
            const dotTone = status ? DOT_STATUS_CLASSES[status] : DOT_TONE_CLASSES[tone];
            const iconTone = status ? ICON_STATUS_CLASSES[status] : ICON_TONE_CLASSES[tone];
            const railTone = status === 'finish' ? 'bg-pi-primary/60' : 'bg-pi-border';

            return {
                ...item,
                isLast: idx === list.length - 1,
                dotClasses: `relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${transition} ${dotTone}`,
                iconWrapClasses: `relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${transition} ${iconTone}`,
                railClasses: `my-1 w-0.5 flex-1 min-h-6 ${transition} ${railTone}`,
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
