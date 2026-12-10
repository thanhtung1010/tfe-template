import { DOCUMENT, isPlatformBrowser } from '@angular/common';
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
    model,
    output,
    signal,
    viewChild,
    viewChildren,
} from '@angular/core';
import {
    IPiAnchorFlatItem,
    IPiAnchorItem,
    PI_ANCHOR_DIRECTION,
    PI_ANCHOR_VARIANT,
} from './anchor.types';

@Component({
    selector: 'pi-anchor',
    templateUrl: './anchor.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiAnchor {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    readonly items = input<readonly IPiAnchorItem[]>([]);
    readonly activeKey = model<string>('');
    readonly offsetTop = input<number>(80);
    readonly direction = input<PI_ANCHOR_DIRECTION>('vertical');
    readonly variant = input<PI_ANCHOR_VARIANT>('line');
    readonly animated = input(true, { transform: booleanAttribute });

    readonly itemClick = output<IPiAnchorItem>();

    protected readonly anchorListRef = viewChild<ElementRef<HTMLElement>>('anchorListRef');
    protected readonly anchorLinks = viewChildren<ElementRef<HTMLElement>>('anchorLink');

    protected readonly indicatorRect = signal<{
        readonly left: number;
        readonly top: number;
        readonly width: number;
        readonly height: number;
        readonly ready: boolean;
    }>({ left: 0, top: 0, width: 0, height: 0, ready: false });

    private readonly _indicatorTransitionEnabled = signal(false);

    protected readonly isHorizontal = computed(() => this.direction() === 'horizontal');
    protected readonly showRail = computed(
        () => !this.isHorizontal() && (this.variant() === 'line' || this.variant() === 'dot')
    );

    protected readonly railClasses = computed(() =>
        this.variant() === 'dot'
            ? 'pointer-events-none absolute top-0 bottom-0 left-[2px] w-0.5 rounded-full bg-pi-border'
            : 'pointer-events-none absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-pi-border'
    );

    protected readonly navClasses = computed(() => {
        if (this.isHorizontal()) {
            return this.variant() === 'pill'
                ? 'relative inline-flex max-w-full items-center gap-1 overflow-x-auto'
                : 'relative flex w-full items-center gap-5 overflow-x-auto border-b border-pi-border pb-2';
        }
        return 'relative flex flex-col';
    });

    protected readonly resolvedActiveKey = computed(() => {
        const cur = this.activeKey();
        if (cur) return cur;
        return this.items()[0]?.key ?? '';
    });

    protected readonly flatItems = computed<readonly IPiAnchorFlatItem[]>(() => {
        const active = this.resolvedActiveKey();
        const horizontal = this.isHorizontal();
        const variant = this.variant();
        const result: IPiAnchorFlatItem[] = [];

        const walk = (list: readonly IPiAnchorItem[], depth: number): void => {
            for (const item of list) {
                const isActive = item.key === active;
                let itemClasses = 'relative z-10 flex items-center bg-transparent transition-colors duration-150 ';
                if (horizontal) {
                    itemClasses +=
                        variant === 'pill'
                            ? 'h-8 shrink-0 rounded-md px-3'
                            : 'h-8 shrink-0';
                } else if (variant === 'pill') {
                    itemClasses += depth > 0 ? 'h-8 rounded-md pl-6 pr-3' : 'h-8 rounded-md px-3';
                } else {
                    itemClasses += depth > 0 ? 'h-8 pl-6' : 'h-8 pl-3.5';
                }

                const textSize = !horizontal && depth > 0 ? 'text-xs' : 'text-[13px]';
                const linkClasses = isActive
                    ? `font-semibold text-pi-primary ${textSize}`
                    : `font-medium text-pi-text-secondary hover:text-pi-text ${textSize}`;

                result.push({
                    key: item.key,
                    title: item.title,
                    href: item.href,
                    depth,
                    active: isActive,
                    itemClasses,
                    linkClasses,
                });

                if (!horizontal && item.children?.length) {
                    walk(item.children, depth + 1);
                }
            }
        };

        walk(this.items(), 0);
        return result;
    });

    private readonly _activeIndex = computed(() => {
        const key = this.resolvedActiveKey();
        const idx = this.flatItems().findIndex((item) => item.key === key);
        return idx >= 0 ? idx : 0;
    });

    protected readonly indicatorClasses = computed(() => {
        const rect = this.indicatorRect();
        if (!rect.ready) return 'hidden';

        const trans =
            this.animated() && this._indicatorTransitionEnabled()
                ? 'transition-[transform,width,height] duration-220 ease-out motion-reduce:transition-none'
                : 'transition-none';

        const variant = this.variant();
        const horizontal = this.isHorizontal();

        if (variant === 'pill') {
            return `pointer-events-none absolute top-0 left-0 rounded-md bg-pi-primary/15 ${trans}`;
        }
        if (variant === 'dot') {
            return horizontal
                ? `pointer-events-none absolute bottom-0.5 left-0 h-1.5 w-1.5 rounded-full bg-pi-primary ${trans}`
                : `pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 rounded-full bg-pi-primary ${trans}`;
        }
        return horizontal
            ? `pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-pi-primary ${trans}`
            : `pointer-events-none absolute top-0 left-0 w-0.5 rounded-full bg-pi-primary ${trans}`;
    });

    protected readonly indicatorTransform = computed(() => {
        const rect = this.indicatorRect();
        const variant = this.variant();
        const horizontal = this.isHorizontal();

        if (variant === 'pill') {
            return `translate(${rect.left}px, ${rect.top}px)`;
        }
        if (variant === 'dot') {
            return horizontal
                ? `translateX(${rect.left + rect.width / 2 - 3}px)`
                : `translateY(${rect.top + rect.height / 2 - 3}px)`;
        }
        return horizontal ? `translateX(${rect.left}px)` : `translateY(${rect.top}px)`;
    });

    protected readonly indicatorWidth = computed(() => {
        const variant = this.variant();
        const horizontal = this.isHorizontal();
        if (variant === 'pill' || (variant === 'line' && horizontal)) {
            return `${this.indicatorRect().width}px`;
        }
        return null;
    });

    protected readonly indicatorHeight = computed(() => {
        const variant = this.variant();
        const horizontal = this.isHorizontal();
        if (variant === 'pill' || (variant === 'line' && !horizontal)) {
            return `${this.indicatorRect().height}px`;
        }
        return null;
    });

    constructor() {
        afterRenderEffect(() => {
            this._activeIndex();
            this.direction();
            this.variant();
            this.flatItems();
            this._updateIndicator();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const listEl = this.anchorListRef()?.nativeElement;
            if (!listEl) return;

            const observer = new ResizeObserver(() => this._updateIndicator());
            observer.observe(listEl);
            onCleanup(() => observer.disconnect());
        });
    }

    private _updateIndicator(): void {
        const listEl = this.anchorListRef()?.nativeElement;
        const activeEl = this.anchorLinks()[this._activeIndex()]?.nativeElement;
        if (!listEl || !activeEl) return;

        const listRect = listEl.getBoundingClientRect();
        const linkRect = activeEl.getBoundingClientRect();
        const wasReady = this.indicatorRect().ready;

        this.indicatorRect.set({
            left: linkRect.left - listRect.left + listEl.scrollLeft,
            top: linkRect.top - listRect.top + listEl.scrollTop,
            width: linkRect.width,
            height: linkRect.height,
            ready: true,
        });

        if (!wasReady && this._isBrowser) {
            requestAnimationFrame(() => {
                this._indicatorTransitionEnabled.set(true);
            });
        }
    }

    protected onSelect(event: Event, item: IPiAnchorFlatItem): void {
        event.preventDefault();
        this.activeKey.set(item.key);
        this.itemClick.emit({ key: item.key, title: item.title, href: item.href });

        if (!this._isBrowser) return;
        const targetId = item.href.startsWith('#') ? item.href.slice(1) : item.href;
        const el = this._document.getElementById(targetId);
        if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - this.offsetTop();
            window.scrollTo({ top, behavior: 'smooth' });
        }
    }
}
