import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { EmptyComponent } from 'pi/empty';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-empty-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, EmptyComponent, ButtonComponent],
    templateUrl: './empty-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyDemoPageComponent {
    protected readonly defaultHtml = `<pi-empty
    title="No projects found"
    description="Get started by creating a new project or importing an existing repository."
/>`;

    protected readonly compactActionHtml = `<pi-empty
    variant="compact"
    title="No matching results"
    description="Try adjusting your search or filter criteria."
/>

<pi-empty
    title="No API keys yet"
    description="Create an API key to authenticate requests from your app."
>
    <button piEmptyAction pi-button variant="primary" size="md" type="button">
        Create API key
    </button>
</pi-empty>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'default' | 'compact'",
            defaultValue: "'default'",
            description: 'Spacing and icon scale for full containers vs. cards/tables.',
        },
        {
            name: 'title',
            kind: 'input',
            type: 'string',
            defaultValue: "'No data'",
            description: 'Primary empty-state heading.',
        },
        {
            name: 'description',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'Optional helper text below the title.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string',
            defaultValue: "'pi-inbox'",
            description: 'Default icon name rendered via <pi-svg-loader>.',
        },
        {
            name: '[piEmptyIcon]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'Custom illustration or icon element overriding the default icon.',
        },
        {
            name: '[piEmptyAction]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'Action slot for primary CTA buttons or links.',
        },
    ];
}
