import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiDrawer, PiDrawerFooterDirective } from 'pi/drawer';
import { IconComponent } from 'pi/icon';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-drawer-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiDrawer, PiDrawerFooterDirective, ButtonComponent, IconComponent],
    templateUrl: './drawer-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerDemoPageComponent {
    protected readonly rightOpen = signal(false);
    protected readonly leftOpen = signal(false);
    protected readonly customOpen = signal(false);

    protected readonly code = `<pi-drawer [(open)]="rightOpen" title="Inspect Deployment" placement="right">
    Scrollable drawer body content.
    <div piDrawerFooter class="flex justify-end gap-2">
        <button pi-button (click)="rightOpen.set(false)">Close</button>
    </div>
</pi-drawer>`;

    protected readonly customCode = `<pi-drawer
    [(open)]="customOpen"
    [headerTemplate]="drawerHeaderTpl"
    [contentTemplate]="drawerBodyTpl"
    [footerTemplate]="drawerFooterTpl"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Controls drawer visibility.' },
        { name: 'placement', kind: 'input', type: "'left' | 'right'", defaultValue: "'right'", description: 'Edge from which the drawer slides.' },
        { name: 'width', kind: 'input', type: 'string', defaultValue: "'400px'", description: 'Maximum drawer width.' },
        { name: 'headerTemplate / contentTemplate / footerTemplate', kind: 'input', type: 'TemplateRef<unknown> | null', defaultValue: 'null', description: 'Custom templates for header, body, and footer (or use [piDrawerHeader] / [piDrawerFooter]).' },
    ];
}
