import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiCollapse, PiCollapsePanel } from 'pi/collapse';
import { IconComponent } from 'pi/icon';
import { PiSwitch } from 'pi/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-collapse-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiCollapse, PiCollapsePanel, PiSwitch, ButtonComponent, IconComponent],
    templateUrl: './collapse-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollapseDemoPageComponent {
    protected readonly activeKeys = signal<readonly string[]>(['1']);
    protected readonly customActiveKeys = signal<readonly string[]>(['c1']);
    protected readonly animated = signal(true);
    protected readonly actionCount = signal(0);

    protected readonly code = `<pi-collapse [(activeKeys)]="activeKeys" accordion [animated]="animated()">
    <pi-collapse-panel key="1" header="How do I install?">Run npm install -E @tfe/pi</pi-collapse-panel>
    <pi-collapse-panel key="2" header="Does it support SSR?">Yes, full hydration support.</pi-collapse-panel>
</pi-collapse>`;

    protected readonly customCode = `<pi-collapse [(activeKeys)]="customActiveKeys">
    <pi-collapse-panel key="c1" header="Project Settings" icon="settings">
        <button pi-button size="sm" variant="text" piCollapseActions (click)="onHeaderAction()">Action</button>
        Configure build targets and tokens.
    </pi-collapse-panel>
</pi-collapse>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'activeKeys', kind: 'model', type: 'readonly string[]', defaultValue: '[]', description: 'Expanded panel keys.' },
        { name: 'accordion', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Allows at most one open panel at a time.' },
        { name: 'ghost', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Borderless minimal variant.' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enables smooth expand/collapse and chevron rotation animations.' },
        { name: 'icon (panel)', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'Custom icon name replacing the default chevron (or use [piCollapseIcon]).' },
        { name: 'actionsTemplate (panel)', kind: 'input', type: 'TemplateRef | null', defaultValue: 'null', description: 'Right-aligned header actions template (or use [piCollapseActions]).' },
    ];

    protected onHeaderAction(): void {
        this.actionCount.update((c) => c + 1);
    }
}
