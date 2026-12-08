import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiTooltip } from 'pi/tooltip';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tooltip-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTooltip, ButtonComponent],
    templateUrl: './tooltip-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipDemoPageComponent {
    protected readonly code = `<pi-tooltip text="Tooltip on top" placement="top">
    <button pi-button size="sm" type="button">Top</button>
</pi-tooltip>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'text', kind: 'input', type: 'string', defaultValue: "''", description: 'Tooltip text content.' },
        { name: 'placement', kind: 'input', type: 'PI_OVERLAY_PLACEMENT', defaultValue: "'top'", description: 'Preferred floating placement.' },
    ];
}
