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
    model,
    output,
    signal,
    viewChild,
    viewChildren,
} from '@angular/core';
import { PiCheckbox } from '@pi/data-entry/checkbox';
import { IconComponent } from '@pi/base/icon';
import { PaginationComponent } from '@pi/data-display/pagination';
import { ResultComponent } from '@pi/base/result';
import { IPiTableColumn, IPiTableSort, PI_TABLE_SORT_DIRECTION } from './table.types';

const DEFAULT_FIXED_COL_WIDTH_PX = 140;
const SELECTION_COL_WIDTH_PX = 48;

function parsePixelWidth(width: string | undefined): number {
    if (!width) return DEFAULT_FIXED_COL_WIDTH_PX;
    const parsed = Number.parseFloat(width);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_FIXED_COL_WIDTH_PX;
}

@Component({
    selector: 'pi-table',
    imports: [IconComponent, PaginationComponent, PiCheckbox, ResultComponent],
    templateUrl: './table.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-table-host',
    },
})
export class PiTable {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly columns = input<readonly IPiTableColumn[]>([]);
    readonly data = input<readonly Record<string, unknown>[]>([]);
    readonly rowKey = input<string>('id');
    readonly selectable = input(false, { transform: booleanAttribute });
    readonly selectedKeys = model<readonly string[]>([]);
    readonly loading = input(false, { transform: booleanAttribute });
    readonly emptyText = input<string>('No matching records');
    readonly totalPrefixText = input<string>('Total');
    readonly totalSuffixText = input<string>('items');
    readonly page = model<number>(1);
    readonly pageSize = model<number>(10);
    readonly showPagination = input(true, { transform: booleanAttribute });
    readonly sort = input(false, { transform: booleanAttribute });
    readonly multiSort = input(false, { transform: booleanAttribute });
    readonly sortState = model<readonly IPiTableSort[]>([]);
    readonly sortChange = output<readonly IPiTableSort[]>();

    protected readonly tableRef = viewChild<ElementRef<HTMLTableElement>>('tableRef');
    protected readonly selectionHeaderCell =
        viewChild<ElementRef<HTMLTableCellElement>>('selectionHeaderCell');
    protected readonly headerCells = viewChildren<ElementRef<HTMLTableCellElement>>('headerCell');

    private readonly _measuredWidths = signal<{
        selection: number;
        cols: readonly number[];
    } | null>(null);

    protected readonly hasLeftFixed = computed(() =>
        this.columns().some((col) => col.fixed === 'left')
    );

    protected readonly selectionHeaderClasses = computed(() =>
        this.hasLeftFixed()
            ? 'pi-table-selection-th pi-table-sticky-left-th'
            : 'pi-table-selection-th'
    );

    protected readonly selectionCellBaseClasses = computed(() =>
        this.hasLeftFixed()
            ? 'pi-table-selection-td pi-table-sticky-left-td'
            : 'pi-table-selection-td'
    );

    protected readonly columnMeta = computed(() => {
        const cols = this.columns();
        const masterSort = this.sort();
        const sortMap = new Map<string, PI_TABLE_SORT_DIRECTION>();
        for (const s of this.sortState()) {
            sortMap.set(s.key, s.direction);
        }

        const measured = this._measuredWidths();
        const selectionWidth = measured?.selection ?? SELECTION_COL_WIDTH_PX;
        const selectionPinned = this.selectable() && this.hasLeftFixed();

        const leftOffsets = new Array<number | null>(cols.length).fill(null);
        const rightOffsets = new Array<number | null>(cols.length).fill(null);
        let lastLeftIdx = -1;
        let firstRightIdx = -1;

        let accLeft = selectionPinned ? selectionWidth : 0;
        for (let i = 0; i < cols.length; i++) {
            if (cols[i].fixed === 'left') {
                leftOffsets[i] = accLeft;
                const w = measured?.cols[i] ?? parsePixelWidth(cols[i].width);
                accLeft += w;
                lastLeftIdx = i;
            }
        }

        let accRight = 0;
        for (let i = cols.length - 1; i >= 0; i--) {
            if (cols[i].fixed === 'right') {
                rightOffsets[i] = accRight;
                const w = measured?.cols[i] ?? parsePixelWidth(cols[i].width);
                accRight += w;
                firstRightIdx = i;
            }
        }

        return cols.map((col, idx) => {
            const isSortable = masterSort && col.sortable !== false;
            const activeDir = isSortable ? (sortMap.get(col.key) ?? null) : null;

            const upIconClasses =
                activeDir === 'asc'
                    ? 'pi-table-sort-up pi-table-sort--active'
                    : activeDir === 'desc'
                      ? 'pi-table-sort-up pi-table-sort--dim'
                      : 'pi-table-sort-up';

            const downIconClasses =
                activeDir === 'desc'
                    ? 'pi-table-sort-down pi-table-sort--active'
                    : activeDir === 'asc'
                      ? 'pi-table-sort-down pi-table-sort--dim'
                      : 'pi-table-sort-down';

            const leftPx = leftOffsets[idx];
            const rightPx = rightOffsets[idx];
            const isFixedLeft = leftPx !== null;
            const isFixedRight = rightPx !== null;
            const isFixed = isFixedLeft || isFixedRight;

            let edgeShadow = '';
            if (idx === lastLeftIdx) {
                edgeShadow = 'pi-table-edge-left';
            } else if (idx === firstRightIdx) {
                edgeShadow = 'pi-table-edge-right';
            }

            const headerClasses = isFixed
                ? `pi-table-th pi-table-sticky-th ${edgeShadow}`.trim()
                : 'pi-table-th';

            const cellStickyClasses = isFixed
                ? `pi-table-td pi-table-sticky-td ${edgeShadow}`.trim()
                : 'pi-table-td';

            return {
                col,
                isSortable,
                width: col.width ?? (isFixed ? `${DEFAULT_FIXED_COL_WIDTH_PX}px` : null),
                leftStyle: isFixedLeft ? `${leftPx}px` : null,
                rightStyle: isFixedRight ? `${rightPx}px` : null,
                isFixed,
                upIconClasses,
                downIconClasses,
                headerClasses,
                cellStickyClasses,
            };
        });
    });

    protected readonly totalCount = computed(() => this.data().length);
    protected readonly totalPages = computed(() =>
        Math.max(1, Math.ceil(this.totalCount() / Math.max(1, this.pageSize())))
    );
    protected readonly currentPage = computed(() =>
        Math.min(Math.max(1, this.page()), this.totalPages())
    );

    protected readonly skeletonRows = computed(() => {
        const count = Math.min(Math.max(this.pageSize(), 1), 5);
        const widths = [
            'pi-table-skeleton-bar--w75',
            'pi-table-skeleton-bar--w66',
            'pi-table-skeleton-bar--w80',
            'pi-table-skeleton-bar--w50',
        ];
        const meta = this.columnMeta();

        return Array.from({ length: count }, (_, rowIdx) => ({
            key: `sk-${rowIdx}`,
            cells: meta.map((m, colIdx) => ({
                key: `${rowIdx}-${m.col.key}`,
                meta: m,
                barClass: `pi-skeleton pi-table-skeleton-bar ${widths[(rowIdx + colIdx) % widths.length]}`,
            })),
        }));
    });

    protected readonly pagedRows = computed(() => {
        const rows = this.showPagination()
            ? this.data().slice(
                  (this.currentPage() - 1) * Math.max(1, this.pageSize()),
                  this.currentPage() * Math.max(1, this.pageSize())
              )
            : this.data();
        const keyField = this.rowKey();
        const selected = new Set(this.selectedKeys());
        const meta = this.columnMeta();

        return rows.map((row, idx) => {
            const rk = String(row[keyField] ?? idx);
            const isSelected = selected.has(rk);
            const stickyBg = isSelected
                ? 'pi-table-sticky-bg--selected'
                : 'pi-table-sticky-bg';

            return {
                key: rk,
                raw: row,
                selected: isSelected,
                selectionCellClasses: this.hasLeftFixed()
                    ? `${this.selectionCellBaseClasses()} ${stickyBg}`
                    : this.selectionCellBaseClasses(),
                cells: meta.map((m) => ({
                    key: m.col.key,
                    value: String(row[m.col.key] ?? ''),
                    meta: m,
                    classes: m.isFixed
                        ? `${m.cellStickyClasses} ${stickyBg}`
                        : m.cellStickyClasses,
                })),
            };
        });
    });

    protected readonly allSelected = computed(() => {
        const rows = this.pagedRows();
        return rows.length > 0 && rows.every((r) => r.selected);
    });

    protected readonly indeterminate = computed(() => {
        const rows = this.pagedRows();
        const count = rows.filter((r) => r.selected).length;
        return count > 0 && count < rows.length;
    });

    constructor() {
        afterRenderEffect(() => {
            this.columns();
            this.selectable();
            this.data();
            this.loading();
            this._measureHeaderWidths();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const tableEl = this.tableRef()?.nativeElement;
            if (!tableEl) return;

            const observer = new ResizeObserver(() => this._measureHeaderWidths());
            observer.observe(tableEl);
            onCleanup(() => observer.disconnect());
        });
    }

    private _measureHeaderWidths(): void {
        if (!this._isBrowser) return;
        const cols = this.columns();
        const ths = this.headerCells();
        if (ths.length !== cols.length) return;

        const selectionWidth =
            this.selectionHeaderCell()?.nativeElement.getBoundingClientRect().width ??
            SELECTION_COL_WIDTH_PX;

        const colWidths = ths.map((ref, idx) => {
            const w = ref.nativeElement.getBoundingClientRect().width;
            return w > 0 ? w : parsePixelWidth(cols[idx].width);
        });

        const prev = this._measuredWidths();
        if (
            prev &&
            Math.abs(prev.selection - selectionWidth) <= 0.25 &&
            prev.cols.length === colWidths.length &&
            prev.cols.every((w, i) => Math.abs(w - colWidths[i]) <= 0.25)
        ) {
            return;
        }

        this._measuredWidths.set({
            selection: selectionWidth,
            cols: colWidths,
        });
    }

    protected toggleSort(col: IPiTableColumn): void {
        if (!this.sort() || col.sortable === false) return;

        const current = this.sortState();
        const existing = current.find((s) => s.key === col.key);
        const nextDir: PI_TABLE_SORT_DIRECTION | null = !existing
            ? 'asc'
            : existing.direction === 'asc'
              ? 'desc'
              : null;

        let next: readonly IPiTableSort[];
        if (!this.multiSort()) {
            next = nextDir ? [{ key: col.key, direction: nextDir }] : [];
        } else if (nextDir === null) {
            next = current.filter((s) => s.key !== col.key);
        } else if (existing) {
            next = current.map((s) =>
                s.key === col.key ? { key: col.key, direction: nextDir } : s
            );
        } else {
            next = [...current, { key: col.key, direction: nextDir }];
        }

        this.sortState.set(next);
        this.sortChange.emit(next);
    }

    protected toggleAll(): void {
        const rowKeys = this.pagedRows().map((r) => r.key);
        if (this.allSelected()) {
            const set = new Set(rowKeys);
            this.selectedKeys.update((cur) => cur.filter((k) => !set.has(k)));
        } else {
            const set = new Set([...this.selectedKeys(), ...rowKeys]);
            this.selectedKeys.set(Array.from(set));
        }
    }

    protected toggleRow(key: string): void {
        const cur = this.selectedKeys();
        this.selectedKeys.set(
            cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]
        );
    }
}
