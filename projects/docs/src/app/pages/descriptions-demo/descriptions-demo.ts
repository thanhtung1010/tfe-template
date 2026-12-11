import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IPiDescriptionItem, PiDescriptions } from 'pi/descriptions';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-descriptions-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiDescriptions],
    templateUrl: './descriptions-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DescriptionsDemoPageComponent {
    protected readonly items: readonly IPiDescriptionItem[] = [
        { label: 'Product', value: 'Antigravity UI', icon: 'package' },
        { label: 'Version', value: 'v2.4.0', icon: 'tag', iconPosition: 'suffix' },
        { label: 'License', value: 'MIT', icon: 'shield' },
        { label: 'Region', value: 'us-west-2', icon: 'globe', iconPosition: 'suffix' },
    ];

    protected readonly code = `<pi-descriptions title="Service Info" [items]="items" bordered [column]="2" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional heading above the grid.' },
        { name: 'items', kind: 'input', type: 'readonly IPiDescriptionItem[]', defaultValue: '[]', description: 'Key-value pairs (supports icon and iconPosition).' },
        { name: 'bordered', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Renders bordered table cells.' },
        { name: 'column', kind: 'input', type: '1 | 2 | 3', defaultValue: '2', description: 'Number of columns on desktop.' },
        { name: 'layout', kind: 'input', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: 'Label-value arrangement.' },
        { name: 'item.icon / iconPosition', kind: 'input', type: "string / 'prefix' | 'suffix'", defaultValue: "— / 'prefix'", description: 'Optional inline icon beside the item label.' },
    ];
}
