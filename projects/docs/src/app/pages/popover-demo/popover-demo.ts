import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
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
    protected readonly actionsOpen = signal(false);
    protected readonly lastAction = signal('None');
    protected readonly confirmStatus = signal('Pending');

    protected readonly code = `<pi-popover title="Workspace Quota" content="You have used 82% of monthly build minutes." placement="bottom">
    <button pi-button type="button">Click me</button>
</pi-popover>`;

    protected readonly actionsCode = `<pi-popover title="Reset Cache?" content="Clearing the build cache may slow down the next deploy." [(open)]="actionsOpen">
    <button pi-button type="button">Popover with Actions</button>
    <div piPopoverActions class="flex items-center gap-2">
        <button pi-button size="sm" variant="text" (click)="onCancel()">Cancel</button>
        <button pi-button size="sm" variant="primary" (click)="onConfirm()">Confirm</button>
    </div>
</pi-popover>`;

    protected readonly confirmCode = `<pi-popover
    confirm
    danger
    title="Delete this record?"
    content="This permanently removes the record from workspace storage."
    okText="Delete"
    placement="top"
    (confirmed)="onPopconfirmOk()"
    (cancelled)="onPopconfirmCancel()"
>
    <button pi-button variant="primary" danger type="button">Delete Record</button>
</pi-popover>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'Popover card heading.' },
        { name: 'content', kind: 'input', type: 'string', defaultValue: "''", description: 'Body text (or use [piPopoverContent]).' },
        { name: 'placement', kind: 'input', type: 'PI_OVERLAY_PLACEMENT', defaultValue: "'bottom'", description: 'Floating placement.' },
        { name: 'actionsTemplate', kind: 'input', type: 'TemplateRef | null', defaultValue: 'null', description: 'Optional footer actions template (or use [piPopoverActions]).' },
        { name: 'confirm', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables confirmation mode with alert icon and Cancel / Confirm buttons.' },
        { name: 'okText / cancelText', kind: 'input', type: 'string / string', defaultValue: "'Confirm' / 'Cancel'", description: 'Button labels in confirm mode.' },
        { name: 'danger', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Applies destructive styling in confirm mode.' },
        { name: 'confirmed / cancelled', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when Confirm or Cancel is clicked in confirm mode.' },
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Two-way open state.' },
    ];

    protected onCancel(): void {
        this.lastAction.set('Cancelled');
        this.actionsOpen.set(false);
    }

    protected onConfirm(): void {
        this.lastAction.set('Confirmed');
        this.actionsOpen.set(false);
    }

    protected onPopconfirmOk(label: string): void {
        this.confirmStatus.set(label);
    }

    protected onPopconfirmCancel(): void {
        this.confirmStatus.set('Cancelled');
    }
}
