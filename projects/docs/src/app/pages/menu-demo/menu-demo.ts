import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IPiMenuItem, PiMenu } from 'pi/menu';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-menu-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiMenu, ButtonComponent],
    templateUrl: './menu-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuDemoPageComponent {
    protected readonly selectedKey = signal('overview');
    protected readonly collapsed = signal(false);

    protected readonly items: readonly IPiMenuItem[] = [
        { key: 'overview', label: 'Overview', icon: 'pi-home' },
        {
            key: 'components',
            label: 'Components',
            icon: 'pi-layers',
            children: [
                { key: 'buttons', label: 'Buttons' },
                { key: 'navigation', label: 'Navigation' },
            ],
        },
        { key: 'files', label: 'Assets', icon: 'pi-folder', badge: '4' },
    ];

    protected readonly code = `<pi-menu [items]="items" [(selectedKey)]="selectedKey" [collapsed]="collapsed()" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiMenuItem[]', defaultValue: '[]', description: 'Menu tree items.' },
        { name: 'mode', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Sidebar or topbar layout.' },
        { name: 'collapsed', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Collapses vertical menu to icon rail.' },
        { name: 'selectedKey', kind: 'model', type: 'string', defaultValue: "''", description: 'Active item key.' },
    ];
}
