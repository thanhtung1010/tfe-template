import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    TemplateRef,
    computed,
    contentChildren,
    effect,
    inject,
    input,
    output,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import { SplitterPanelComponent } from './splitter-panel';
import { PI_SPLITTER_LAYOUT } from './splitter.types';

const PI_ICON_CHEVRON_LEFT =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
const PI_ICON_CHEVRON_RIGHT =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';
const PI_ICON_CHEVRON_UP =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
const PI_ICON_CHEVRON_DOWN =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

interface ISplitterRenderItem {
    readonly index: number;
    readonly template: TemplateRef<unknown>;
    readonly flexGrow: number;
    readonly panelClasses: string;
    readonly isCollapsed: boolean;
    readonly showBar: boolean;
    readonly resizable: boolean;
    readonly barClasses: string;
    readonly gripClasses: string;
    readonly showPrevButton: boolean;
    readonly showNextButton: boolean;
    readonly prevButtonLabel: string;
    readonly nextButtonLabel: string;
    readonly ariaOrientation: 'vertical' | 'horizontal';
    readonly ariaValueNow: number;
    readonly prevIcon: string;
    readonly nextIcon: string;
}

@Component({
    selector: 'pi-splitter',
    imports: [NgTemplateOutlet, SvgLoaderComponent],
    templateUrl: './splitter.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block h-full w-full min-h-0 min-w-0',
    },
})
export class SplitterComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _svgService = inject(SvgLoaderService);
    private readonly _containerEl = viewChild<ElementRef<HTMLElement>>('containerEl');
    private readonly _panels = contentChildren(SplitterPanelComponent);

    readonly layout = input<PI_SPLITTER_LAYOUT>('horizontal');

    readonly resizeStart = output<readonly number[]>();
    readonly resize = output<readonly number[]>();
    readonly resizeEnd = output<readonly number[]>();

    protected readonly sizes = signal<readonly number[]>([]);
    protected readonly draggingBarIndex = signal<number | null>(null);

    private readonly _savedBeforeCollapse = new Map<number, number>();
    private _cleanupDrag: (() => void) | null = null;

    constructor() {
        this._svgService.registerIcons({
            'pi-chevron-left': PI_ICON_CHEVRON_LEFT,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
            'pi-chevron-up': PI_ICON_CHEVRON_UP,
            'pi-chevron-down': PI_ICON_CHEVRON_DOWN,
        });

        effect(() => {
            const panels = this._panels();
            const count = panels.length;
            if (count === 0) {
                this.sizes.set([]);
                return;
            }

            const existing = untracked(() => this.sizes());
            if (existing.length === count) {
                return;
            }

            const totalPx = this._getAvailableTrackSize();
            const parsed: (number | null)[] = panels.map((p) =>
                this._parseSizeToPercent(p.size(), totalPx)
            );
            const assignedSum = parsed.reduce<number>((sum, val) => sum + (val ?? 0), 0);
            const autoCount = parsed.filter((v) => v === null).length;
            const autoShare =
                autoCount > 0 ? Math.max(0, 100 - assignedSum) / autoCount : 0;

            let initial = parsed.map((v) => (v !== null ? v : autoShare));
            const sum = initial.reduce((a, b) => a + b, 0);
            if (sum > 0 && Math.abs(sum - 100) > 0.01) {
                initial = initial.map((v) => (v / sum) * 100);
            } else if (sum === 0) {
                initial = Array.from({ length: count }, () => 100 / count);
            }

            this.sizes.set(initial);
        });

        this._destroyRef.onDestroy(() => {
            this._cleanupDrag?.();
        });
    }

    protected readonly isVertical = computed(() => this.layout() === 'vertical');

    protected readonly containerClasses = computed(() =>
        this.isVertical()
            ? 'flex h-full w-full min-h-0 min-w-0 flex-col overflow-hidden'
            : 'flex h-full w-full min-h-0 min-w-0 flex-row overflow-hidden'
    );

    protected readonly renderedItems = computed<readonly ISplitterRenderItem[]>(() => {
        const panels = this._panels();
        const currentSizes = this.sizes();
        const vertical = this.isVertical();
        const activeIdx = this.draggingBarIndex();
        const count = panels.length;

        return panels.map((panel, index) => {
            const nextPanel = panels[index + 1];
            const showBar = index < count - 1;
            const resizable = showBar && panel.resizable() && (nextPanel?.resizable() ?? true);
            const isDragging = activeIdx === index;
            const pct = currentSizes[index] ?? 100 / Math.max(1, count);
            const nextPct = showBar ? (currentSizes[index + 1] ?? 100 / Math.max(1, count)) : 0;
            const prevCollapsed = pct <= 0.5;
            const nextCollapsed = showBar && nextPct <= 0.5;
            const canCollapsePrev = showBar && panel.collapsible();
            const canCollapseNext = showBar && (nextPanel?.collapsible() ?? false);
            const hasButtons = canCollapsePrev || canCollapseNext;
            const showPrevButton =
                showBar && ((canCollapsePrev && !prevCollapsed) || (canCollapseNext && nextCollapsed));
            const showNextButton =
                showBar && ((canCollapseNext && !nextCollapsed) || (canCollapsePrev && prevCollapsed));

            const barSizeClass = vertical
                ? hasButtons
                    ? 'h-4.5 w-full flex-row'
                    : 'h-2 w-full flex-row'
                : hasButtons
                  ? 'w-4.5 h-full flex-col'
                  : 'w-2 h-full flex-col';

            const cursorClass = resizable
                ? vertical
                    ? 'cursor-row-resize'
                    : 'cursor-col-resize'
                : 'cursor-default';

            const stateBg = isDragging
                ? 'bg-pi-sweet'
                : resizable
                  ? 'bg-pi-bg-subtle hover:bg-pi-sweet/70'
                  : 'bg-pi-bg-subtle';

            const gripClasses = vertical
                ? isDragging
                    ? 'h-[3px] w-9 rounded-full bg-pi-primary transition-colors'
                    : 'h-[2px] w-7 rounded-full bg-pi-border-strong group-hover:bg-pi-primary transition-colors'
                : isDragging
                  ? 'w-[3px] h-9 rounded-full bg-pi-primary transition-colors'
                  : 'w-[2px] h-7 rounded-full bg-pi-border-strong group-hover:bg-pi-primary transition-colors';

            return {
                index,
                template: panel.panelTemplate(),
                flexGrow: Math.max(0, pct),
                panelClasses: prevCollapsed
                    ? 'min-h-0 min-w-0 overflow-hidden'
                    : 'min-h-0 min-w-0 overflow-auto',
                isCollapsed: prevCollapsed,
                showBar,
                resizable,
                barClasses: `group relative z-10 flex shrink-0 select-none items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-pi-primary ${barSizeClass} ${cursorClass} ${stateBg}`,
                gripClasses,
                showPrevButton,
                showNextButton,
                prevButtonLabel: nextCollapsed ? 'Restore next panel' : 'Collapse previous panel',
                nextButtonLabel: prevCollapsed ? 'Restore previous panel' : 'Collapse next panel',
                ariaOrientation: vertical ? 'horizontal' : 'vertical',
                ariaValueNow: Math.round(pct),
                prevIcon: vertical ? 'pi-chevron-up' : 'pi-chevron-left',
                nextIcon: vertical ? 'pi-chevron-down' : 'pi-chevron-right',
            };
        });
    });

    protected onStopProp(event: Event): void {
        event.stopPropagation();
    }

    protected onBarPointerDown(event: PointerEvent, barIndex: number): void {
        if (!isPlatformBrowser(this._platformId)) return;
        const panels = this._panels();
        if (!panels[barIndex]?.resizable() || !panels[barIndex + 1]?.resizable()) return;

        event.preventDefault();
        const totalPx = this._getAvailableTrackSize();
        if (totalPx <= 0) return;

        const vertical = this.isVertical();
        const startPos = vertical ? event.clientY : event.clientX;
        const startSizes = [...this.sizes()];

        this.draggingBarIndex.set(barIndex);
        this.resizeStart.emit([...startSizes]);

        const onMove = (moveEvent: PointerEvent) => {
            const currentPos = vertical ? moveEvent.clientY : moveEvent.clientX;
            const deltaPct = ((currentPos - startPos) / totalPx) * 100;
            this._applyDelta(barIndex, startSizes, deltaPct, totalPx);
        };

        const onUp = () => {
            this._cleanupDrag?.();
            this._cleanupDrag = null;
            this.draggingBarIndex.set(null);
            this._syncPanelModels();
            this.resizeEnd.emit([...this.sizes()]);
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);

        this._cleanupDrag = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
        };
    }

    protected onBarKeyDown(event: KeyboardEvent, barIndex: number): void {
        const panels = this._panels();
        if (!panels[barIndex]?.resizable() || !panels[barIndex + 1]?.resizable()) return;

        const vertical = this.isVertical();
        const decKey = vertical ? 'ArrowUp' : 'ArrowLeft';
        const incKey = vertical ? 'ArrowDown' : 'ArrowRight';
        if (event.key !== decKey && event.key !== incKey) return;

        event.preventDefault();
        const step = event.shiftKey ? 10 : 2;
        const deltaPct = event.key === incKey ? step : -step;
        const totalPx = this._getAvailableTrackSize();
        const startSizes = [...this.sizes()];

        this.resizeStart.emit(startSizes);
        this._applyDelta(barIndex, startSizes, deltaPct, totalPx);
        this._syncPanelModels();
        this.resizeEnd.emit([...this.sizes()]);
    }

    protected onCollapsePrev(barIndex: number): void {
        const nextIdx = barIndex + 1;
        const current = [...this.sizes()];
        const prevSize = current[barIndex] ?? 0;
        const nextSize = current[nextIdx] ?? 0;
        const pairTotal = prevSize + nextSize;

        if (nextSize <= 0.5) {
            const restore = Math.min(this._savedBeforeCollapse.get(nextIdx) ?? 30, pairTotal);
            this._savedBeforeCollapse.delete(nextIdx);
            current[nextIdx] = restore;
            current[barIndex] = Math.max(0, pairTotal - restore);
        } else if (prevSize > 0.5) {
            this._savedBeforeCollapse.set(barIndex, prevSize);
            current[barIndex] = 0;
            current[nextIdx] = pairTotal;
        } else {
            return;
        }

        this.sizes.set(current);
        this._syncPanelModels();
        this.resizeEnd.emit([...current]);
    }

    protected onCollapseNext(barIndex: number): void {
        const nextIdx = barIndex + 1;
        const current = [...this.sizes()];
        const prevSize = current[barIndex] ?? 0;
        const nextSize = current[nextIdx] ?? 0;
        const pairTotal = prevSize + nextSize;

        if (prevSize <= 0.5) {
            const restore = Math.min(this._savedBeforeCollapse.get(barIndex) ?? 30, pairTotal);
            this._savedBeforeCollapse.delete(barIndex);
            current[barIndex] = restore;
            current[nextIdx] = Math.max(0, pairTotal - restore);
        } else if (nextSize > 0.5) {
            this._savedBeforeCollapse.set(nextIdx, nextSize);
            current[barIndex] = pairTotal;
            current[nextIdx] = 0;
        } else {
            return;
        }

        this.sizes.set(current);
        this._syncPanelModels();
        this.resizeEnd.emit([...current]);
    }

    private _applyDelta(
        barIndex: number,
        startSizes: readonly number[],
        deltaPct: number,
        totalPx: number
    ): void {
        const panels = this._panels();
        const pA = panels[barIndex];
        const pB = panels[barIndex + 1];
        if (!pA || !pB) return;

        const pairTotal = (startSizes[barIndex] ?? 0) + (startSizes[barIndex + 1] ?? 0);
        const minA = this._parseSizeToPercent(pA.min(), totalPx) ?? 0;
        const maxA = this._parseSizeToPercent(pA.max(), totalPx) ?? pairTotal;
        const minB = this._parseSizeToPercent(pB.min(), totalPx) ?? 0;
        const maxB = this._parseSizeToPercent(pB.max(), totalPx) ?? pairTotal;

        const lowerA = Math.max(minA, pairTotal - maxB);
        const upperA = Math.min(maxA, pairTotal - minB);

        const rawA = (startSizes[barIndex] ?? 0) + deltaPct;
        const clampedA =
            lowerA <= upperA ? Math.min(upperA, Math.max(lowerA, rawA)) : rawA;
        const clampedB = Math.max(0, pairTotal - clampedA);

        const nextSizes = [...startSizes];
        nextSizes[barIndex] = clampedA;
        nextSizes[barIndex + 1] = clampedB;

        this.sizes.set(nextSizes);
        this.resize.emit([...nextSizes]);
    }

    private _syncPanelModels(): void {
        const panels = this._panels();
        const current = this.sizes();
        panels.forEach((panel, idx) => {
            const pct = current[idx];
            if (pct !== undefined) {
                panel.size.set(Math.round(pct * 10) / 10);
            }
        });
    }

    private _getAvailableTrackSize(): number {
        if (!isPlatformBrowser(this._platformId)) return 1000;
        const el = this._containerEl()?.nativeElement;
        if (!el) return 1000;
        const vertical = this.isVertical();
        const rect = el.getBoundingClientRect();
        const containerDim = vertical ? rect.height : rect.width;
        if (containerDim <= 0) return 1000;

        let barsDim = 0;
        const separators = el.querySelectorAll<HTMLElement>(':scope > [role="separator"]');
        separators.forEach((sep) => {
            const sepRect = sep.getBoundingClientRect();
            barsDim += vertical ? sepRect.height : sepRect.width;
        });

        const available = containerDim - barsDim;
        return available > 0 ? available : containerDim;
    }

    private _parseSizeToPercent(
        raw: number | string | undefined,
        totalPx: number
    ): number | null {
        if (raw === undefined || raw === null || raw === '') return null;
        if (typeof raw === 'number') return raw;
        const trimmed = raw.trim();
        if (trimmed.endsWith('%')) {
            const num = Number.parseFloat(trimmed.slice(0, -1));
            return Number.isNaN(num) ? null : num;
        }
        if (trimmed.endsWith('px')) {
            const px = Number.parseFloat(trimmed.slice(0, -2));
            return Number.isNaN(px) || totalPx <= 0 ? null : (px / totalPx) * 100;
        }
        const num = Number.parseFloat(trimmed);
        return Number.isNaN(num) ? null : num;
    }
}
