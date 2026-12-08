import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiPopover } from 'pi/popover';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-popover-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiPopover, ButtonComponent],
    templateUrl: './popover-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverDemoPageComponent {
    protected readonly code = `<pi-popover title="Workspace Quota" content="You have used 82% of monthly build minutes." placement="bottom">
    <button pi-button type="button">Click me</button>
</pi-popover>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'Popover card heading.' },
        { name: 'content', kind: 'input', type: 'string', defaultValue: "''", description: 'Body text (or use [piPopoverContent]).' },
        { name: 'placement', kind: 'input', type: 'PI_OVERLAY_PLACEMENT', defaultValue: "'bottom'", description: 'Floating placement.' },
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Two-way open state.' },
    ];
}
