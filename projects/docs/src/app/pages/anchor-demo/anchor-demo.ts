import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiAnchorItem, PiAnchor } from 'pi/anchor';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-anchor-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiAnchor],
    templateUrl: './anchor-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnchorDemoPageComponent {
    protected readonly activeKey = signal('install');

    protected readonly items: readonly IPiAnchorItem[] = [
        { key: 'overview', title: 'Overview', href: '#overview' },
        {
            key: 'install',
            title: 'Installation',
            href: '#install',
            children: [
                { key: 'npm', title: 'NPM Package', href: '#npm' },
                { key: 'tailwind', title: 'Tailwind v4 Setup', href: '#tailwind' },
            ],
        },
        { key: 'api', title: 'API Reference', href: '#api' },
    ];

    protected readonly code = `<pi-anchor [items]="items" [(activeKey)]="activeKey" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiAnchorItem[]', defaultValue: '[]', description: 'Nested anchor link items.' },
        { name: 'activeKey', kind: 'model', type: 'string', defaultValue: "''", description: 'Currently highlighted anchor key.' },
        { name: 'offsetTop', kind: 'input', type: 'number', defaultValue: '80', description: 'Scroll offset in pixels.' },
    ];
}
