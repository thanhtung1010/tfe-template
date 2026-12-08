import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiPopconfirm } from 'pi/popconfirm';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-popconfirm-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiPopconfirm, ButtonComponent],
    templateUrl: './popconfirm-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopconfirmDemoPageComponent {
    protected readonly status = signal('Waiting for action');

    protected readonly code = `<pi-popconfirm title="Delete this record?" danger confirmText="Delete" (confirmed)="onDelete()">
    <button pi-button variant="primary" danger size="sm" type="button">Delete Item</button>
</pi-popconfirm>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "'Are you sure?'", description: 'Confirmation prompt text.' },
        { name: 'danger', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Styles confirm button as destructive.' },
        { name: 'confirmed', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when Confirm is clicked.' },
    ];
}
