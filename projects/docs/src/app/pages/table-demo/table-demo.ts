import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiSwitch } from 'pi/switch';
import { IPiTableColumn, IPiTableSort, PiTable } from 'pi/table';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IDemoMemberRow extends Record<string, unknown> {
    readonly id: string;
    readonly name: string;
    readonly role: string;
    readonly score: number;
    readonly department: string;
    readonly region: string;
    readonly status: string;
    readonly updated: string;
}

const STATUS_PRIORITY: Record<string, number> = {
    Active: 1,
    Pending: 2,
    Suspended: 3,
};

@Component({
    selector: 'docs-table-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTable, ButtonComponent, PiSwitch],
    templateUrl: './table-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableDemoPageComponent {
    protected readonly loading = signal(false);
    protected readonly multiSort = signal(false);
    protected readonly showPagination = signal(true);
    protected readonly selectedKeys = signal<readonly string[]>(['1']);
    protected readonly page = signal(1);
    protected readonly pageSize = signal(5);
    protected readonly sortState = signal<readonly IPiTableSort[]>([]);

    protected readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name', sortable: true, fixed: 'left', width: '160px' },
        { key: 'role', title: 'Role', sortable: true, width: '170px' },
        { key: 'department', title: 'Department', sortable: false, width: '150px' },
        { key: 'region', title: 'Region', sortable: false, width: '140px' },
        { key: 'score', title: 'Score', sortable: true, width: '120px' },
        { key: 'status', title: 'Status', sortable: true, width: '130px' },
        { key: 'updated', title: 'Last Active', sortable: false, fixed: 'right', width: '140px' },
    ];

    private readonly _rawData: readonly IDemoMemberRow[] = [
        { id: '1', name: 'Elena Vance', role: 'Staff Engineer', department: 'Core UI', region: 'us-west-2', score: 98, status: 'Active', updated: '2 mins ago' },
        { id: '2', name: 'Marcus Chen', role: 'Product Designer', department: 'Design Systems', region: 'ap-southeast-1', score: 91, status: 'Pending', updated: '1 hour ago' },
        { id: '3', name: 'Priya Nair', role: 'Release Manager', department: 'Platform Ops', region: 'eu-central-1', score: 84, status: 'Suspended', updated: '3 days ago' },
        { id: '4', name: 'Lucas Weber', role: 'Frontend Lead', department: 'Docs & DX', region: 'eu-west-1', score: 95, status: 'Active', updated: '5 hours ago' },
        { id: '5', name: 'Sofia Alvarez', role: 'QA Architect', department: 'Reliability', region: 'us-east-1', score: 89, status: 'Active', updated: '12 mins ago' },
        { id: '6', name: 'Kenji Sato', role: 'Security Lead', department: 'AppSec', region: 'ap-northeast-1', score: 96, status: 'Active', updated: '35 mins ago' },
        { id: '7', name: 'Hannah Brooks', role: 'Tech Writer', department: 'Documentation', region: 'us-west-1', score: 82, status: 'Pending', updated: '2 days ago' },
        { id: '8', name: 'Noah Patel', role: 'Systems Engineer', department: 'Runtime', region: 'eu-west-2', score: 88, status: 'Active', updated: '4 hours ago' },
    ];

    protected readonly sortedData = computed(() => {
        const sorts = this.sortState();
        const list = [...this._rawData];
        if (sorts.length === 0) return list;

        return list.sort((a, b) => {
            for (const s of sorts) {
                const factor = s.direction === 'asc' ? 1 : -1;
                let cmp = 0;
                if (s.key === 'score') {
                    cmp = a.score - b.score;
                } else if (s.key === 'status') {
                    cmp = (STATUS_PRIORITY[a.status] ?? 99) - (STATUS_PRIORITY[b.status] ?? 99);
                } else {
                    cmp = String(a[s.key] ?? '').localeCompare(String(b[s.key] ?? ''));
                }
                if (cmp !== 0) return cmp * factor;
            }
            return 0;
        });
    });

    protected readonly sortStateLabel = computed(() => {
        const sorts = this.sortState();
        return sorts.length > 0
            ? JSON.stringify(sorts)
            : '[]';
    });

    protected readonly code = `<pi-table
    [columns]="columns"
    [data]="sortedData()"
    selectable
    [(selectedKeys)]="selectedKeys"
    [loading]="loading()"
    [showPagination]="showPagination()"
    [sort]="true"
    [multiSort]="multiSort()"
    [(sortState)]="sortState"
    [(page)]="page"
    [(pageSize)]="pageSize"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'columns', kind: 'input', type: 'readonly IPiTableColumn[]', defaultValue: '[]', description: 'Column definitions supporting sortable, width, and fixed left/right.' },
        { name: 'data', kind: 'input', type: 'readonly Record<string, unknown>[]', defaultValue: '[]', description: 'Table row records (rendered in the exact order provided).' },
        { name: 'selectable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables row selection checkboxes.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays skeleton loading rows matching visible columns.' },
        { name: 'page / pageSize', kind: 'model', type: 'number / number', defaultValue: '1 / 10', description: 'Two-way pagination models synced with pi-pagination.' },
        { name: 'showPagination', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows pagination footer and slices rows by page/pageSize.' },
        { name: 'sort', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Master toggle enabling column sorting.' },
        { name: 'multiSort', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Allows sorting by multiple columns simultaneously.' },
        { name: 'sortState', kind: 'model', type: 'readonly IPiTableSort[]', defaultValue: '[]', description: 'Two-way bound array of active { key, direction } sorts.' },
        { name: 'sortChange', kind: 'output', type: 'readonly IPiTableSort[]', defaultValue: '—', description: 'Emits the updated sort array when a sortable header is clicked.' },
    ];

    protected onMultiSortChange(enabled: boolean): void {
        this.multiSort.set(enabled);
        if (!enabled && this.sortState().length > 1) {
            this.sortState.set(this.sortState().slice(0, 1));
        }
    }
}
