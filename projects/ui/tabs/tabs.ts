import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChildren,
    effect,
    inject,
    input,
    linkedSignal,
    model,
    signal,
    viewChild,
    viewChildren,
} from '@angular/core';
import { IconComponent } from 'pi/icon';
import { PI_TABS_PARENT, PiTabPane } from './tab-pane';
import { PI_TABS_ORIENTATION, PI_TABS_SIZE, PI_TABS_TYPE } from './tabs.types';

const TAB_SIZE_CLASSES: Record<PI_TABS_SIZE, string> = {
    sm: 'h-8 px-2.5 text-xs',
    md: 'h-9 px-3.5 text-[13px]',
    lg: 'h-10 px-4 text-sm',
};

@Component({
    selector: 'pi-tabs',
    imports: [IconComponent],
    templateUrl: './tabs.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_TABS_PARENT,
            useExisting: PiTabs,
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class PiTabs {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    readonly activeKey = model<string>('');
    readonly type = input<PI_TABS_TYPE>('line');
    readonly orientation = input<PI_TABS_ORIENTATION>('horizontal');
    readonly size = input<PI_TABS_SIZE>('md');
    readonly animated = input(true, { transform: booleanAttribute });

    protected readonly panes = contentChildren(PiTabPane);
    protected readonly tabListRef = viewChild<ElementRef<HTMLElement>>('tabListRef');
    protected readonly tabButtons = viewChildren<ElementRef<HTMLElement>>('tabBtn');

    protected readonly indicatorRect = signal<{
        readonly left: number;
        readonly top: number;
        readonly width: number;
        readonly height: number;
        readonly ready: boolean;
    }>({ left: 0, top: 0, width: 0, height: 0, ready: false });

    private readonly _indicatorTransitionEnabled = signal(false);

    readonly resolvedActiveKey = computed(() => {
        const current = this.activeKey();
        const all = this.panes();
        if (current && all.some((p) => p.key() === current)) {
            return current;
        }
        return all.find((p) => !p.disabled())?.key() ?? all[0]?.key() ?? '';
    });

    private readonly _activeIndex = computed(() => {
        const key = this.resolvedActiveKey();
        const idx = this.panes().findIndex((p) => p.key() === key);
        return idx >= 0 ? idx : 0;
    });

    private readonly _directionState = linkedSignal<
        number,
        { readonly index: number; readonly dir: 'next' | 'prev'; readonly hasChanged: boolean }
    >({
        source: this._activeIndex,
        computation: (next, previous) => ({
            index: next,
            dir: previous ? (next >= previous.value.index ? 'next' : 'prev') : 'next',
            hasChanged: Boolean(previous && previous.value.index !== next),
        }),
    });

    readonly panelEnterClass = computed(() => {
        const state = this._directionState();
        if (!this.animated() || !state.hasChanged) return '';
        if (this.isVertical()) {
            return state.dir === 'next' ? 'pi-panel-slide-down-enter' : 'pi-panel-slide-up-enter';
        }
        return state.dir === 'next' ? 'pi-step-panel-next-enter' : 'pi-step-panel-prev-enter';
    });

    protected readonly isVertical = computed(() => this.orientation() === 'vertical');
    protected readonly isCard = computed(() => this.type() === 'card');

    protected readonly rootClasses = computed(() =>
        this.isVertical() ? 'flex flex-col gap-4 sm:flex-row sm:items-start' : 'flex flex-col gap-4'
    );

    protected readonly tabListClasses = computed(() => {
        if (this.isVertical()) {
            return 'relative flex shrink-0 flex-col gap-1 sm:w-52';
        }
        if (this.isCard()) {
            return 'relative inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-pi-lg border border-pi-border bg-pi-bg-subtle p-1';
        }
        return 'relative flex w-full items-center gap-5 border-b border-pi-border overflow-x-auto';
    });

    protected readonly indicatorClasses = computed(() => {
        const rect = this.indicatorRect();
        if (!rect.ready) return 'hidden';

        const trans =
            this.animated() && this._indicatorTransitionEnabled()
                ? 'transition-[transform,width,height] duration-220 ease-out'
                : 'transition-none';

        if (this.isVertical()) {
            return `pointer-events-none absolute top-0 left-0 rounded-pi-md bg-pi-bg-selected ${trans}`;
        }
        if (this.isCard()) {
            return `pointer-events-none absolute top-0 left-0 rounded-pi-sm border border-pi-border bg-pi-surface shadow-xs ${trans}`;
        }
        return `pointer-events-none absolute bottom-0 left-0 h-0.5 bg-pi-primary ${trans}`;
    });

    protected readonly indicatorTransform = computed(() => {
        const rect = this.indicatorRect();
        if (this.isVertical()) return `translateY(${rect.top}px)`;
        if (this.isCard()) return `translate(${rect.left}px, ${rect.top}px)`;
        return `translateX(${rect.left}px)`;
    });

    protected readonly indicatorWidth = computed(() => `${this.indicatorRect().width}px`);

    protected readonly indicatorHeight = computed(() =>
        this.isVertical() || this.isCard() ? `${this.indicatorRect().height}px` : null
    );

    protected readonly tabItems = computed(() => {
        const active = this.resolvedActiveKey();
        const vertical = this.isVertical();
        const card = this.isCard();
        const sizeCls = TAB_SIZE_CLASSES[this.size()];

        return this.panes().map((pane) => {
            const key = pane.key();
            const disabled = pane.disabled();
            const selected = key === active;

            let classes = `relative z-10 inline-flex shrink-0 items-center gap-2 bg-transparent font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pi-primary/30 ${sizeCls} `;

            if (disabled) {
                classes += 'cursor-not-allowed text-pi-text-disabled ';
            } else if (vertical) {
                classes += selected
                    ? 'w-full justify-start rounded-pi-md text-pi-primary font-semibold '
                    : 'w-full justify-start rounded-pi-md text-pi-text-secondary hover:bg-pi-surface-hover/60 hover:text-pi-text ';
            } else if (card) {
                classes += selected
                    ? 'rounded-pi-sm text-pi-text font-semibold '
                    : 'rounded-pi-sm text-pi-text-secondary hover:text-pi-text ';
            } else {
                classes += selected
                    ? 'text-pi-primary font-semibold cursor-pointer '
                    : 'text-pi-text-secondary hover:text-pi-text cursor-pointer ';
            }

            return {
                key,
                label: pane.label(),
                icon: pane.icon(),
                badge: pane.badge(),
                disabled,
                selected,
                classes,
            };
        });
    });

    constructor() {
        afterRenderEffect(() => {
            this._activeIndex();
            this.orientation();
            this.type();
            this.size();
            this.panes();
            this._updateIndicator();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const listEl = this.tabListRef()?.nativeElement;
            if (!listEl) return;

            const observer = new ResizeObserver(() => this._updateIndicator());
            observer.observe(listEl);
            onCleanup(() => observer.disconnect());
        });
    }

    private _updateIndicator(): void {
        const btn = this.tabButtons()[this._activeIndex()]?.nativeElement;
        if (!btn) return;

        const wasReady = this.indicatorRect().ready;
        this.indicatorRect.set({
            left: btn.offsetLeft,
            top: btn.offsetTop,
            width: btn.offsetWidth,
            height: btn.offsetHeight,
            ready: true,
        });

        if (!wasReady && this._isBrowser) {
            requestAnimationFrame(() => {
                this._indicatorTransitionEnabled.set(true);
            });
        }
    }

    protected selectTab(key: string, disabled: boolean): void {
        if (disabled) return;
        this.activeKey.set(key);
    }
}
