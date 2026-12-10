import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiAnchorItem, PiAnchor } from 'pi/anchor';
import { PiSwitch } from 'pi/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-anchor-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiAnchor, PiSwitch],
    templateUrl: './anchor-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnchorDemoPageComponent {
    protected readonly activeKey = signal('install');
    protected readonly animated = signal(true);
    protected readonly lineVariantKey = signal('install');
    protected readonly pillVariantKey = signal('install');
    protected readonly dotVariantKey = signal('install');
    protected readonly horizontalLineKey = signal('overview');
    protected readonly horizontalPillKey = signal('overview');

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

    protected readonly horizontalItems: readonly IPiAnchorItem[] = [
        { key: 'overview', title: 'Overview', href: '#overview' },
        { key: 'features', title: 'Features', href: '#features' },
        { key: 'pricing', title: 'Pricing', href: '#pricing' },
        { key: 'changelog', title: 'Changelog', href: '#changelog' },
        { key: 'api', title: 'API Reference', href: '#api' },
    ];

    protected readonly code = `<pi-anchor [items]="items" [(activeKey)]="activeKey" [animated]="animated()" />`;

    protected readonly variantCode = `<pi-anchor [items]="items" [(activeKey)]="lineKey" variant="line" />
<pi-anchor [items]="items" [(activeKey)]="pillKey" variant="pill" />
<pi-anchor [items]="items" [(activeKey)]="dotKey" variant="dot" />`;

    protected readonly horizontalCode = `<pi-anchor [items]="horizontalItems" [(activeKey)]="lineKey" direction="horizontal" variant="line" />
<pi-anchor [items]="horizontalItems" [(activeKey)]="pillKey" direction="horizontal" variant="pill" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiAnchorItem[]', defaultValue: '[]', description: 'Nested anchor link items.' },
        { name: 'activeKey', kind: 'model', type: 'string', defaultValue: "''", description: 'Currently highlighted anchor key.' },
        { name: 'offsetTop', kind: 'input', type: 'number', defaultValue: '80', description: 'Scroll offset in pixels.' },
        { name: 'direction', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Layout orientation of the anchor list.' },
        { name: 'variant', kind: 'input', type: "'line' | 'pill' | 'dot'", defaultValue: "'line'", description: 'Active indicator visual style.' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enables smooth sliding indicator transitions.' },
    ];
}
