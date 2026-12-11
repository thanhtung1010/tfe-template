import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { PiModal } from 'pi/modal';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-modal-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiModal, ButtonComponent, IconComponent],
    templateUrl: './modal-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalDemoPageComponent {
    protected readonly standardOpen = signal(false);
    protected readonly dangerOpen = signal(false);
    protected readonly customOpen = signal(false);

    protected readonly code = `<button pi-button variant="primary" (click)="open.set(true)">Open Modal</button>
<pi-modal [(open)]="open" title="Edit Project Settings" (confirmed)="open.set(false)">
    Changes take effect immediately for all contributors.
</pi-modal>`;

    protected readonly customCode = `<pi-modal
    [(open)]="customOpen"
    [headerTemplate]="customHeaderTpl"
    [contentTemplate]="customBodyTpl"
    [footerTemplate]="customFooterTpl"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Controls modal visibility.' },
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'Dialog header title.' },
        { name: 'danger', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Styles confirm button and icon as destructive.' },
        { name: 'centered', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Vertically centers the dialog.' },
        { name: 'headerTemplate / contentTemplate / footerTemplate', kind: 'input', type: 'TemplateRef<unknown> | null', defaultValue: 'null', description: 'Custom templates for header, body, and footer (or use [piModalHeader] / [piModalFooter]).' },
        { name: 'confirmed', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when Confirm is clicked.' },
    ];
}
