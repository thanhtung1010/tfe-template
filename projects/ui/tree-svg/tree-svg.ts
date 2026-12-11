import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    TemplateRef,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { IconComponent } from 'pi/icon';
import {
    IPiTreeSvgNode,
    IPiTreeSvgNodeTemplateContext,
    PI_TREE_SVG_ORIENTATION,
} from './tree-svg.types';

const CANVAS_PADDING = 32;
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 2.0;
const ZOOM_STEP = 0.15;
const CORNER_RADIUS = 8;

interface IMeasuredTreeNode {
    readonly raw: IPiTreeSvgNode;
    readonly span: number;
    readonly childrenTotalSpan: number;
    readonly children: readonly IMeasuredTreeNode[];
}

interface IPlacedTreeNode {
    readonly raw: IPiTreeSvgNode;
    readonly x: number;
    readonly y: number;
    readonly primaryCoord: number;
}

interface ILayoutEdge {
    readonly id: string;
    readonly fromId: string;
    readonly toId: string;
    readonly path: string;
}

interface ILayoutResult {
    readonly nodes: readonly IPlacedTreeNode[];
    readonly edges: readonly ILayoutEdge[];
    readonly width: number;
    readonly height: number;
}

function clampZoom(val: number): number {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(val * 100) / 100));
}

function computeInitials(label: string): string {
    const parts = label.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function buildRoundedElbowPath(
    px: number,
    py: number,
    cx: number,
    cy: number,
    orientation: PI_TREE_SVG_ORIENTATION
): string {
    if (orientation === 'vertical') {
        if (Math.abs(px - cx) < 0.5) {
            return `M ${px} ${py} L ${cx} ${cy}`;
        }
        const midY = (py + cy) / 2;
        const dx = cx - px;
        const dirX = dx > 0 ? 1 : -1;
        const r = Math.max(
            0,
            Math.min(CORNER_RADIUS, Math.abs(dx) / 2, Math.abs(midY - py), Math.abs(cy - midY))
        );
        return `M ${px} ${py} L ${px} ${midY - r} Q ${px} ${midY} ${px + dirX * r} ${midY} L ${cx - dirX * r} ${midY} Q ${cx} ${midY} ${cx} ${midY + r} L ${cx} ${cy}`;
    }

    if (Math.abs(py - cy) < 0.5) {
        return `M ${px} ${py} L ${cx} ${cy}`;
    }
    const midX = (px + cx) / 2;
    const dy = cy - py;
    const dirY = dy > 0 ? 1 : -1;
    const r = Math.max(
        0,
        Math.min(CORNER_RADIUS, Math.abs(dy) / 2, Math.abs(midX - px), Math.abs(cx - midX))
    );
    return `M ${px} ${py} L ${midX - r} ${py} Q ${midX} ${py} ${midX} ${py + dirY * r} L ${midX} ${cy - dirY * r} Q ${midX} ${cy} ${midX + r} ${cy} L ${cx} ${cy}`;
}

@Component({
    selector: 'pi-tree-svg',
    imports: [IconComponent, NgTemplateOutlet],
    templateUrl: './tree-svg.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiTreeSvgComponent {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly nodes = input<readonly IPiTreeSvgNode[]>([]);
    readonly nodeWidth = input<number>(180);
    readonly nodeHeight = input<number>(96);
    readonly horizontalGap = input<number>(24);
    readonly verticalGap = input<number>(48);
    readonly orientation = input<PI_TREE_SVG_ORIENTATION>('vertical');
    readonly zoomable = input(true, { transform: booleanAttribute });
    readonly pannable = input(true, { transform: booleanAttribute });
    readonly nodeTemplate = input<TemplateRef<IPiTreeSvgNodeTemplateContext> | null>(null);
    readonly selectedId = model<string | null>(null);

    readonly nodeClick = output<IPiTreeSvgNode>();
    readonly nodeHover = output<IPiTreeSvgNode | null>();

    protected readonly viewportRef = viewChild<ElementRef<HTMLElement>>('viewportRef');

    protected readonly hoveredNodeId = signal<string | null>(null);
    protected readonly scale = signal<number>(1);
    protected readonly translateX = signal<number>(0);
    protected readonly translateY = signal<number>(0);
    protected readonly isPanning = signal<boolean>(false);

    private _hasInteracted = false;
    private _dragMoved = false;
    private _dragState: {
        pointerId: number;
        startX: number;
        startY: number;
        originX: number;
        originY: number;
    } | null = null;

    protected readonly layout = computed<ILayoutResult>(() => {
        const roots = this.nodes();
        const w = this.nodeWidth();
        const h = this.nodeHeight();
        const hGap = this.horizontalGap();
        const vGap = this.verticalGap();
        const orient = this.orientation();
        const isVertical = orient === 'vertical';

        if (roots.length === 0) {
            return { nodes: [], edges: [], width: w + CANVAS_PADDING * 2, height: h + CANVAS_PADDING * 2 };
        }

        const primarySize = isVertical ? w : h;
        const depthSize = isVertical ? h : w;
        const primaryGap = isVertical ? hGap : vGap;
        const depthGap = isVertical ? vGap : hGap;

        const measure = (node: IPiTreeSvgNode): IMeasuredTreeNode => {
            const kids = (node.children ?? []).map(measure);
            if (kids.length === 0) {
                return { raw: node, span: primarySize, childrenTotalSpan: 0, children: [] };
            }
            const childrenTotalSpan =
                kids.reduce((acc, child) => acc + child.span, 0) +
                (kids.length - 1) * primaryGap;
            return {
                raw: node,
                span: Math.max(primarySize, childrenTotalSpan),
                childrenTotalSpan,
                children: kids,
            };
        };

        const measuredRoots = roots.map(measure);
        const placedNodes: IPlacedTreeNode[] = [];
        const edges: ILayoutEdge[] = [];

        const place = (measured: IMeasuredTreeNode, startPrimary: number, depth: number): IPlacedTreeNode => {
            const depthCoord = CANVAS_PADDING + depth * (depthSize + depthGap);
            let primaryCoord: number;
            const childResults: IPlacedTreeNode[] = [];

            if (measured.children.length === 0) {
                primaryCoord = startPrimary + (measured.span - primarySize) / 2;
            } else {
                let cursor = startPrimary + (measured.span - measured.childrenTotalSpan) / 2;
                for (const child of measured.children) {
                    const placedChild = place(child, cursor, depth + 1);
                    childResults.push(placedChild);
                    cursor += child.span + primaryGap;
                }
                const firstCenter = childResults[0].primaryCoord + primarySize / 2;
                const lastCenter =
                    childResults[childResults.length - 1].primaryCoord + primarySize / 2;
                primaryCoord = (firstCenter + lastCenter) / 2 - primarySize / 2;
            }

            const placed: IPlacedTreeNode = {
                raw: measured.raw,
                x: isVertical ? primaryCoord : depthCoord,
                y: isVertical ? depthCoord : primaryCoord,
                primaryCoord,
            };
            placedNodes.push(placed);

            for (const child of childResults) {
                const px = isVertical ? placed.x + w / 2 : placed.x + w;
                const py = isVertical ? placed.y + h : placed.y + h / 2;
                const cx = isVertical ? child.x + w / 2 : child.x;
                const cy = isVertical ? child.y : child.y + h / 2;

                edges.push({
                    id: `${placed.raw.id}->${child.raw.id}`,
                    fromId: placed.raw.id,
                    toId: child.raw.id,
                    path: buildRoundedElbowPath(px, py, cx, cy, orient),
                });
            }

            return placed;
        };

        let rootCursor = CANVAS_PADDING;
        for (const root of measuredRoots) {
            place(root, rootCursor, 0);
            rootCursor += root.span + primaryGap;
        }

        let maxX = 0;
        let maxY = 0;
        for (const n of placedNodes) {
            if (n.x + w > maxX) maxX = n.x + w;
            if (n.y + h > maxY) maxY = n.y + h;
        }

        return {
            nodes: placedNodes,
            edges,
            width: maxX + CANVAS_PADDING,
            height: maxY + CANVAS_PADDING,
        };
    });

    protected readonly renderedEdges = computed(() => {
        const hovered = this.hoveredNodeId();
        const selected = this.selectedId();
        return this.layout().edges.map((edge) => {
            const highlighted =
                (hovered !== null && (edge.fromId === hovered || edge.toId === hovered)) ||
                (selected !== null && (edge.fromId === selected || edge.toId === selected));
            return {
                ...edge,
                highlighted,
            };
        });
    });

    protected readonly renderedNodes = computed(() => {
        const hovered = this.hoveredNodeId();
        const selected = this.selectedId();
        return this.layout().nodes.map((node) => {
            const isHovered = hovered === node.raw.id;
            const isSelected = selected === node.raw.id;
            const isActiveStatus = node.raw.status?.toUpperCase() === 'ACTIVE';

            let cardClasses =
                'flex h-full w-full flex-col justify-between rounded-pi-lg border bg-pi-surface p-2.5 text-left transition-all duration-150 motion-reduce:transition-none ';
            if (isSelected) {
                cardClasses += 'border-pi-primary bg-pi-sweet/30 ring-2 ring-pi-primary/25 shadow-md ';
            } else if (isHovered) {
                cardClasses += 'border-pi-primary/70 ring-2 ring-pi-primary/15 shadow-sm ';
            } else {
                cardClasses += 'border-pi-border shadow-xs ';
            }
            if (node.raw.nodeClass) {
                cardClasses += node.raw.nodeClass;
            }

            const statusClasses = isActiveStatus
                ? 'inline-flex items-center rounded-full bg-pi-success-bg px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-pi-success border border-pi-success-border'
                : 'inline-flex items-center rounded-full bg-pi-bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-pi-text-muted border border-pi-border';

            return {
                ...node,
                initials: computeInitials(node.raw.label),
                hovered: isHovered,
                selected: isSelected,
                cardClasses,
                statusClasses,
                templateContext: {
                    $implicit: node.raw,
                    hovered: isHovered,
                    selected: isSelected,
                } satisfies IPiTreeSvgNodeTemplateContext,
            };
        });
    });

    protected readonly viewportClasses = computed(() => {
        const base =
            'relative h-[420px] w-full select-none overflow-hidden rounded-pi-lg border border-pi-border bg-pi-bg-subtle touch-none';
        if (!this.pannable()) return base;
        return this.isPanning() ? `${base} cursor-grabbing` : `${base} cursor-grab`;
    });

    protected readonly stageTransform = computed(
        () => `translate(${this.translateX()}px, ${this.translateY()}px) scale(${this.scale()})`
    );

    protected readonly zoomPercentLabel = computed(() => `${Math.round(this.scale() * 100)}%`);

    protected readonly canZoomIn = computed(() => this.scale() < MAX_ZOOM);
    protected readonly canZoomOut = computed(() => this.scale() > MIN_ZOOM);

    constructor() {
        afterNextRender(() => {
            this.fitToView();
        });

        effect(() => {
            this.orientation();
            this.nodes();
            if (this._isBrowser && !this._hasInteracted) {
                requestAnimationFrame(() => this.fitToView());
            }
        });
    }

    fitToView(): void {
        if (!this._isBrowser) return;
        const vp = this.viewportRef()?.nativeElement;
        if (!vp) return;

        const rect = vp.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const { width, height } = this.layout();
        const fitScale = clampZoom(
            Math.min(1, (rect.width - 24) / Math.max(width, 1), (rect.height - 24) / Math.max(height, 1))
        );

        this.scale.set(fitScale);
        this.translateX.set((rect.width - width * fitScale) / 2);
        this.translateY.set(Math.max(12, (rect.height - height * fitScale) / 2));
        this._hasInteracted = false;
    }

    protected zoomIn(): void {
        if (!this.zoomable()) return;
        this._zoomAtCenter(clampZoom(this.scale() + ZOOM_STEP));
    }

    protected zoomOut(): void {
        if (!this.zoomable()) return;
        this._zoomAtCenter(clampZoom(this.scale() - ZOOM_STEP));
    }

    protected onWheel(event: WheelEvent): void {
        if (!this.zoomable()) return;
        event.preventDefault();

        const vp = this.viewportRef()?.nativeElement;
        if (!vp) return;
        const rect = vp.getBoundingClientRect();
        const pointerX = event.clientX - rect.left;
        const pointerY = event.clientY - rect.top;

        const delta = event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
        this._zoomToPoint(clampZoom(this.scale() + delta), pointerX, pointerY);
    }

    protected onPointerDown(event: PointerEvent): void {
        if (!this.pannable() || event.button !== 0) return;
        const target = event.target as HTMLElement | null;
        if (target?.closest('[data-tree-controls]')) return;

        this._dragMoved = false;
        this._dragState = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: this.translateX(),
            originY: this.translateY(),
        };
    }

    protected onPointerMove(event: PointerEvent): void {
        if (!this._dragState || event.pointerId !== this._dragState.pointerId) return;
        const dx = event.clientX - this._dragState.startX;
        const dy = event.clientY - this._dragState.startY;
        if (!this._dragMoved && Math.hypot(dx, dy) > 4) {
            this._dragMoved = true;
            this.isPanning.set(true);
            this._hasInteracted = true;
        }
        if (this._dragMoved) {
            this.translateX.set(this._dragState.originX + dx);
            this.translateY.set(this._dragState.originY + dy);
        }
    }

    protected onPointerUp(event: PointerEvent): void {
        if (!this._dragState || event.pointerId !== this._dragState.pointerId) return;
        this._dragState = null;
        this.isPanning.set(false);
        if (this._dragMoved && this._isBrowser) {
            requestAnimationFrame(() => {
                this._dragMoved = false;
            });
        }
    }

    protected onNodeEnter(node: IPiTreeSvgNode): void {
        this.hoveredNodeId.set(node.id);
        this.nodeHover.emit(node);
    }

    protected onNodeLeave(node: IPiTreeSvgNode): void {
        if (this.hoveredNodeId() === node.id) {
            this.hoveredNodeId.set(null);
            this.nodeHover.emit(null);
        }
    }

    protected onNodeClick(event: Event, node: IPiTreeSvgNode): void {
        if (this._dragMoved) {
            event.preventDefault();
            return;
        }
        event.stopPropagation();
        this.selectedId.set(node.id);
        this.nodeClick.emit(node);
    }

    private _zoomAtCenter(nextScale: number): void {
        const vp = this.viewportRef()?.nativeElement;
        if (!vp) {
            this.scale.set(nextScale);
            return;
        }
        const rect = vp.getBoundingClientRect();
        this._zoomToPoint(nextScale, rect.width / 2, rect.height / 2);
    }

    private _zoomToPoint(nextScale: number, anchorX: number, anchorY: number): void {
        const prevScale = this.scale();
        if (nextScale === prevScale) return;

        const ratio = nextScale / prevScale;
        this.translateX.set(anchorX - (anchorX - this.translateX()) * ratio);
        this.translateY.set(anchorY - (anchorY - this.translateY()) * ratio);
        this.scale.set(nextScale);
        this._hasInteracted = true;
    }
}
