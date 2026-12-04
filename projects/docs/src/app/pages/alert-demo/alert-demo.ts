import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { AlertComponent } from 'pi/alert';
import { ButtonComponent } from 'pi/button';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-alert-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, AlertComponent, ButtonComponent],
    templateUrl: './alert-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertDemoPageComponent {
    protected readonly showClosableIcon = signal(true);
    protected readonly showClosableText = signal(true);
    protected readonly closedCount = signal(0);

    protected readonly typesHtml = `<pi-alert type="success" showIcon title="Deployment succeeded" />
<pi-alert type="info" showIcon title="New Angular 22 build available" />
<pi-alert type="warning" showIcon title="Disk quota is at 85%" />
<pi-alert type="error" showIcon title="Build failed with 2 errors" />`;

    protected readonly descriptionActionHtml = `<pi-alert
    type="info"
    showIcon
    title="SSR Hydration Active"
    description="All components render cleanly on the server and hydrate without layout shift."
>
    <button piAlertAction pi-button size="sm" variant="primary" type="button">
        Inspect
    </button>
</pi-alert>`;

    protected readonly closableBannerHtml = `<pi-alert
    type="warning"
    showIcon
    closable
    title="Closable Warning"
    description="Click the close icon to dismiss this alert."
    (closed)="onAlertClosed()"
/>
<pi-alert
    type="error"
    banner
    closable
    closeText="Dismiss"
    title="System maintenance scheduled at 02:00 UTC."
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'type',
            kind: 'input',
            type: "'info' | 'success' | 'warning' | 'error'",
            defaultValue: "'info'",
            description: 'Semantic status palette and default icon.',
        },
        {
            name: 'title',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'Primary alert heading text.',
        },
        {
            name: 'description',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'Optional secondary details below the title.',
        },
        {
            name: 'showIcon',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Displays the status icon via <pi-svg-loader>.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Overrides the default status icon name.',
        },
        {
            name: 'closable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Enables dismissing the alert.',
        },
        {
            name: 'closeText',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Optional text label replacing the close icon.',
        },
        {
            name: 'banner',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Full-bleed top banner styling with icon enabled automatically.',
        },
        {
            name: '[piAlertAction]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'Trailing action slot for buttons or links.',
        },
        {
            name: 'closed',
            kind: 'output',
            type: 'void',
            defaultValue: '—',
            description: 'Emits when the user closes the alert.',
        },
    ];

    protected onIconAlertClosed(): void {
        this.showClosableIcon.set(false);
        this.closedCount.update((n) => n + 1);
    }

    protected onTextAlertClosed(): void {
        this.showClosableText.set(false);
        this.closedCount.update((n) => n + 1);
    }

    protected onRestoreAlerts(): void {
        this.showClosableIcon.set(true);
        this.showClosableText.set(true);
    }
}
