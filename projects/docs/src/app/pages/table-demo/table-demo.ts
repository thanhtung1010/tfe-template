import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IPiTableColumn, PiTable } from 'pi/table';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-table-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTable, ButtonComponent],
    templateUrl: './table-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableDemoPageComponent {
    protected readonly loading = signal(false);
    protected readonly selectedKeys = signal<readonly string[]>(['1']);

    protected readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name', sortable: true },
        { key: 'role', title: 'Role', sortable: true },
        { key: 'status', title: 'Status' },
        { key: 'updated', title: 'Last Active' },
    ];

    protected readonly data: readonly Record<string, unknown>[] = [
        { id: '1', name: 'Elena Vance', role: 'Staff Engineer', status: 'Active', updated: '2 mins ago' },
        { id: '2', name: 'Marcus Chen', role: 'Product Designer', status: 'Pending', updated: '1 hour ago' },
        { id: '3', name: 'Priya Nair', role: 'Release Manager', status: 'Suspended', updated: '3 days ago' },
        { id: '4', name: 'Lucas Weber', role: 'Frontend Lead', status: 'Active', updated: '5 hours ago' },
    ];

    protected readonly code = `<pi-table [columns]="columns" [data]="data" selectable [(selectedKeys)]="selectedKeys" [pageSize]="3" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'columns', kind: 'input', type: 'readonly IPiTableColumn[]', defaultValue: '[]', description: 'Column definitions with sortable flag.' },
        { name: 'data', kind: 'input', type: 'readonly Record<string, unknown>[]', defaultValue: '[]', description: 'Table row records.' },
        { name: 'selectable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables row selection checkboxes.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays loading spinner state.' },
    ];
}
