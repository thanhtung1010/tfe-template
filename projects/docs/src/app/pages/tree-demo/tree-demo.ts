import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiTreeNode, PiTree } from 'pi/tree';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tree-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTree],
    templateUrl: './tree-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeDemoPageComponent {
    protected readonly expandedKeys = signal<readonly string[]>(['projects', 'ui']);
    protected readonly checkedKeys = signal<readonly string[]>(['button']);
    protected readonly selectedKey = signal('button');

    protected readonly nodes: readonly IPiTreeNode[] = [
        {
            key: 'projects',
            title: 'projects',
            children: [
                {
                    key: 'ui',
                    title: 'ui',
                    children: [
                        { key: 'button', title: 'button.ts' },
                        { key: 'tabs', title: 'tabs.ts' },
                    ],
                },
                {
                    key: 'docs',
                    title: 'docs',
                    children: [{ key: 'app', title: 'app.routes.ts' }],
                },
            ],
        },
        { key: 'design', title: 'design' },
    ];

    protected readonly code = `<pi-tree [nodes]="nodes" checkable [(expandedKeys)]="expandedKeys" [(checkedKeys)]="checkedKeys" [(selectedKey)]="selectedKey" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'nodes', kind: 'input', type: 'readonly IPiTreeNode[]', defaultValue: '[]', description: 'Hierarchical tree data.' },
        { name: 'checkable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Shows checkboxes with indeterminate propagation.' },
        { name: 'expandedKeys / checkedKeys / selectedKey', kind: 'model', type: 'Signal models', defaultValue: '[]', description: 'Controlled tree state.' },
    ];
}
