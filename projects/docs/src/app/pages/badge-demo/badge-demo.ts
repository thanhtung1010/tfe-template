import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent } from 'pi/avatar';
import { BadgeComponent } from 'pi/badge';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-badge-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, BadgeComponent, AvatarComponent],
    templateUrl: './badge-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeDemoPageComponent {
    protected readonly attachedHtml = `<pi-badge [count]="5">
    <pi-avatar shape="square" size="lg" text="PI" />
</pi-badge>
<pi-badge [count]="24">
    <pi-avatar shape="square" size="lg" text="PI" />
</pi-badge>
<pi-badge [count]="128" [overflowCount]="99">
    <pi-avatar shape="square" size="lg" text="PI" />
</pi-badge>
<pi-badge dot>
    <pi-avatar shape="square" size="lg" text="PI" />
</pi-badge>`;

    protected readonly statusHtml = `<pi-badge status="default" text="Default" />
<pi-badge status="processing" text="Processing" />
<pi-badge status="success" text="Success" />
<pi-badge status="warning" text="Warning" />
<pi-badge status="error" text="Error" />`;

    protected readonly standaloneHtml = `<pi-badge standalone [count]="12" variant="default" />
<pi-badge standalone [count]="8" variant="primary" />
<pi-badge standalone [count]="120" [overflowCount]="99" variant="subtle" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'count',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'Numeric count displayed in the badge.',
        },
        {
            name: 'overflowCount',
            kind: 'input',
            type: 'number',
            defaultValue: '99',
            description: 'Threshold above which count renders as N+.',
        },
        {
            name: 'showZero',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Whether to display the badge when count is 0.',
        },
        {
            name: 'dot',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Renders a compact notification dot instead of a number.',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'default' | 'processing' | 'success' | 'warning' | 'error' | undefined",
            defaultValue: 'undefined',
            description: 'Renders a standalone semantic status dot.',
        },
        {
            name: 'text',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Optional label beside a status dot.',
        },
        {
            name: 'variant',
            kind: 'input',
            type: "'default' | 'primary' | 'subtle'",
            defaultValue: "'default'",
            description: 'Visual style for standalone pill counts.',
        },
        {
            name: 'standalone',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Renders the badge inline without wrapping projected content.',
        },
    ];
}
