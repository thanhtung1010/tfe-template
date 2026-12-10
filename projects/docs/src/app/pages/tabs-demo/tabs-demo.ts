import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiSwitch } from 'pi/switch';
import { PiTabPane, PiTabs } from 'pi/tabs';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tabs-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTabs, PiTabPane, PiSwitch],
    templateUrl: './tabs-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsDemoPageComponent {
    protected readonly activeTab = signal('overview');
    protected readonly animated = signal(true);

    protected readonly lineCode = `<pi-tabs [(activeKey)]="activeTab">
    <pi-tab-pane key="overview" label="Overview" icon="layers">Overview content</pi-tab-pane>
    <pi-tab-pane key="members" label="Members" badge="12">Members content</pi-tab-pane>
    <pi-tab-pane key="audit" label="Audit" disabled>Disabled</pi-tab-pane>
</pi-tabs>`;

    protected readonly cardVerticalCode = `<pi-tabs type="card">
    <pi-tab-pane key="general" label="General">General settings</pi-tab-pane>
    <pi-tab-pane key="billing" label="Billing">Billing details</pi-tab-pane>
</pi-tabs>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'activeKey', kind: 'model', type: 'string', defaultValue: "''", description: 'Two-way bound active tab key.' },
        { name: 'type', kind: 'input', type: "'line' | 'card'", defaultValue: "'line'", description: 'Visual tab bar style.' },
        { name: 'orientation', kind: 'input', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: 'Tab list orientation.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Tab trigger height (32/36/40px).' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enables sliding header indicator and direction-aware panel transitions.' },
    ];
}
