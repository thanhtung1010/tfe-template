import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
    signal,
} from '@angular/core';
import {
    PI_ICON_CHECK,
    PI_ICON_CHEVRON_LEFT,
    PI_ICON_CHEVRON_RIGHT,
    PI_ICON_SPINNER,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { IPiTableColumn, PI_TABLE_SORT_DIR } from './table.types';

const SORT_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>';

const MINUS_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14"/></svg>';

@Component({
    selector: 'pi-table',
    imports: [SvgLoaderComponent],
    templateUrl: './table.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiTable {
    private readonly _svgService = inject(SvgLoaderService);

    readonly columns = input<readonly IPiTableColumn[]>([]);
    readonly data = input<readonly Record<string, unknown>[]>([]);
    readonly rowKey = input<string>('id');
    readonly selectable = input(false, { transform: booleanAttribute });
    readonly selectedKeys = model<readonly string[]>([]);
    readonly loading = input(false, { transform: booleanAttribute });
    readonly emptyText = input<string>('No matching records');
    readonly page = model<number>(1);
    readonly pageSize = input<number>(10);

    protected readonly sortKey = signal<string>('');
    protected readonly sortDir = signal<PI_TABLE_SORT_DIR>(null);

    constructor() {
        this._svgService.registerIcons({
            'pi-check': PI_ICON_CHECK,
            'pi-minus': MINUS_SVG,
            'pi-sort': SORT_SVG,
            'pi-spinner': PI_ICON_SPINNER,
            'pi-chevron-left': PI_ICON_CHEVRON_LEFT,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
        });
    }

    protected readonly sortedData = computed(() => {
        const list = [...this.data()];
        const key = this.sortKey();
        const dir = this.sortDir();
        if (!key || !dir) return list;
        return list.sort((a, b) => {
            const av = String(a[key] ?? '');
            const bv = String(b[key] ?? '');
            return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
        });
    });

    protected readonly totalCount = computed(() => this.sortedData().length);
    protected readonly totalPages = computed(() =>
        Math.max(1, Math.ceil(this.totalCount() / this.pageSize()))
    );

    protected readonly pagedRows = computed(() => {
        const start = (this.page() - 1) * this.pageSize();
        const rows = this.sortedData().slice(start, start + this.pageSize());
        const keyField = this.rowKey();
        const selected = new Set(this.selectedKeys());
        return rows.map((row, idx) => {
            const rk = String(row[keyField] ?? idx);
            return {
                key: rk,
                raw: row,
                selected: selected.has(rk),
                cells: this.columns().map((col) => String(row[col.key] ?? '')),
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

    protected toggleSort(col: IPiTableColumn): void {
        if (!col.sortable) return;
        if (this.sortKey() !== col.key) {
            this.sortKey.set(col.key);
            this.sortDir.set('asc');
        } else if (this.sortDir() === 'asc') {
            this.sortDir.set('desc');
        } else {
            this.sortKey.set('');
            this.sortDir.set(null);
        }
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

    protected prevPage(): void {
        if (this.page() > 1) this.page.update((p) => p - 1);
    }

    protected nextPage(): void {
        if (this.page() < this.totalPages()) this.page.update((p) => p + 1);
    }
}
