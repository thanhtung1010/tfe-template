import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiCollapse, PiCollapsePanel } from 'pi/collapse';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-collapse-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiCollapse, PiCollapsePanel],
    templateUrl: './collapse-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapseDemoPageComponent {
    protected readonly activeKeys = signal<readonly string[]>(['1']);

    protected readonly code = `<pi-collapse [(activeKeys)]="activeKeys" accordion>
    <pi-collapse-panel key="1" header="How do I install?">Run npm install -E @tfe/pi</pi-collapse-panel>
    <pi-collapse-panel key="2" header="Does it support SSR?">Yes, full hydration support.</pi-collapse-panel>
</pi-collapse>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'activeKeys', kind: 'model', type: 'readonly string[]', defaultValue: '[]', description: 'Expanded panel keys.' },
        { name: 'accordion', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Allows at most one open panel at a time.' },
        { name: 'ghost', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Borderless minimal variant.' },
    ];
}
