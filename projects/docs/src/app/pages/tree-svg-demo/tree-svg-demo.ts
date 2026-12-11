import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiSegmentedOption, PiSegmented } from 'pi/segmented';
import { IPiTreeSvgNode, PI_TREE_SVG_ORIENTATION, PiTreeSvgComponent } from 'pi/tree-svg';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IOrgMemberData {
    readonly code: string;
    readonly department: string;
}

@Component({
    selector: 'docs-tree-svg-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTreeSvgComponent, PiSegmented],
    templateUrl: './tree-svg-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeSvgDemoPageComponent {
    protected readonly orientation = signal<PI_TREE_SVG_ORIENTATION>('vertical');
    protected readonly selectedId = signal<string | null>('vp-eng');
    protected readonly hoveredNode = signal<IPiTreeSvgNode | null>(null);
    protected readonly lastClicked = signal<string>('Elena Vance (VP Engineering)');

    protected readonly orientationOptions: readonly IPiSegmentedOption[] = [
        { value: 'vertical', label: 'Vertical' },
        { value: 'horizontal', label: 'Horizontal' },
    ];

    protected readonly orgNodes: readonly IPiTreeSvgNode<IOrgMemberData>[] = [
        {
            id: 'ceo',
            label: 'Clara Lin',
            subtitle: 'Chief Executive Officer',
            badge: 'ORG-001',
            status: 'ACTIVE',
            data: { code: 'EXEC', department: 'Executive' },
            children: [
                {
                    id: 'vp-eng',
                    label: 'Elena Vance',
                    subtitle: 'VP Engineering',
                    badge: 'ENG-101',
                    status: 'ACTIVE',
                    data: { code: 'ENG', department: 'Engineering' },
                    children: [
                        {
                            id: 'fe-lead',
                            label: 'Lucas Weber',
                            subtitle: 'Frontend Lead',
                            badge: 'ENG-201',
                            status: 'ACTIVE',
                            data: { code: 'UI', department: 'Core UI' },
                        },
                        {
                            id: 'sec-lead',
                            label: 'Kenji Sato',
                            subtitle: 'Security Architect',
                            badge: 'SEC-204',
                            status: 'ACTIVE',
                            data: { code: 'SEC', department: 'AppSec' },
                        },
                    ],
                },
                {
                    id: 'vp-design',
                    label: 'Marcus Chen',
                    subtitle: 'Head of Design',
                    badge: 'DES-102',
                    status: 'ACTIVE',
                    data: { code: 'DES', department: 'Design Systems' },
                    children: [
                        {
                            id: 'dx-lead',
                            label: 'Priya Nair',
                            subtitle: 'Design Ops',
                            badge: 'DES-210',
                            status: 'REMOTE',
                            data: { code: 'OPS', department: 'Tooling' },
                        },
                    ],
                },
            ],
        },
    ];

    protected readonly code = `<pi-tree-svg
    [nodes]="orgNodes"
    [orientation]="orientation()"
    [(selectedId)]="selectedId"
    [nodeTemplate]="orgCardTpl"
    (nodeClick)="onNodeClick($event)"
    (nodeHover)="hoveredNode.set($event)"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'nodes', kind: 'input', type: 'readonly IPiTreeSvgNode[]', defaultValue: '[]', description: 'Hierarchical node tree with optional badge, status, avatar, and data.' },
        { name: 'nodeWidth / nodeHeight', kind: 'input', type: 'number / number', defaultValue: '180 / 96', description: 'Dimensions of each node card inside foreignObject.' },
        { name: 'horizontalGap / verticalGap', kind: 'input', type: 'number / number', defaultValue: '24 / 48', description: 'Spacing between sibling nodes and tree levels.' },
        { name: 'orientation', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Top-down or left-to-right hierarchical layout.' },
        { name: 'zoomable / pannable', kind: 'input', type: 'boolean / boolean', defaultValue: 'true / true', description: 'Enables wheel zoom, corner zoom controls, and canvas drag panning.' },
        { name: 'nodeTemplate', kind: 'input', type: 'TemplateRef | null', defaultValue: 'null', description: 'Custom card template receiving { $implicit, hovered, selected }.' },
        { name: 'selectedId', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'Two-way bound selected node ID.' },
        { name: 'nodeClick / nodeHover', kind: 'output', type: 'IPiTreeSvgNode / IPiTreeSvgNode | null', defaultValue: '—', description: 'Emits on node card click or hover changes.' },
    ];

    protected onOrientationChange(val: string): void {
        if (val === 'vertical' || val === 'horizontal') {
            this.orientation.set(val);
        }
    }

    protected onNodeClick(node: IPiTreeSvgNode): void {
        this.lastClicked.set(`${node.label} (${node.subtitle ?? node.id})`);
    }
}
