import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { ResultComponent } from 'pi/result';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-result-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, ResultComponent, ButtonComponent],
    templateUrl: './result-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultDemoPageComponent {
    protected readonly statusesHtml = `<pi-result
    status="success"
    title="Payment Successful"
    subTitle="Order #48291 has been confirmed. A receipt was sent to your email."
>
    <button piResultExtra pi-button variant="primary" type="button">View Order</button>
    <button piResultExtra pi-button type="button">Back to Home</button>
</pi-result>`;

    protected readonly httpHtml = `<pi-result
    status="404"
    title="Page Not Found"
    subTitle="The requested page could not be found or was moved."
>
    <button piResultExtra pi-button variant="primary" size="lg" type="button">Go Home</button>
    <button piResultExtra pi-button size="lg" type="button">Report Issue</button>
</pi-result>

<pi-result
    status="403"
    title="Access Denied"
    subTitle="You do not have permission to view this resource."
>
    <button piResultExtra pi-button variant="primary" size="lg" type="button">Request Access</button>
    <button piResultExtra pi-button size="lg" type="button">Back to Home</button>
</pi-result>`;

    protected readonly emptyHtml = `<pi-result
    status="empty"
    title="No Deployments Yet"
    subTitle="Create your first project deployment to inspect runtime logs."
>
    <button piResultExtra pi-button variant="primary" type="button">New Deployment</button>
</pi-result>

<pi-result
    status="empty"
    size="sm"
    subTitle="No matching items found"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'status',
            kind: 'input',
            type: "'empty' | 'success' | 'info' | 'warning' | 'error' | '403' | '404' | '500'",
            defaultValue: "'info'",
            description: 'Semantic status badge, empty state, or HTTP status code.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'Compact padding/icon scale for tables and dropdowns vs full-section display.',
        },
        {
            name: 'title',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'Primary result heading.',
        },
        {
            name: 'subTitle',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'Supporting helper text below the heading.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Overrides the default status icon via <pi-icon>.',
        },
        {
            name: '[piResultExtra]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'Action buttons slot centered below the subtitle.',
        },
    ];
}
