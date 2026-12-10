import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PaginationComponent } from 'pi/pagination';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-pagination-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PaginationComponent],
    templateUrl: './pagination-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationDemoPageComponent {
    protected readonly basicPage = signal(1);
    protected readonly basicPageSize = signal(20);
    protected readonly narrowPage = signal(4);
    protected readonly narrowPageSize = signal(24);
    protected readonly simplePage = signal(2);

    protected readonly basicHtml = `<pi-pagination
    [(page)]="basicPage"
    [(pageSize)]="basicPageSize"
    [total]="540"
    [pageSizeOptions]="[10, 20, 24, 50, 100]"
/>`;

    protected readonly sizesHtml = `<pi-pagination [page]="2" [total]="240" [pageSize]="20" size="sm" />
<pi-pagination [page]="2" [total]="240" [pageSize]="20" size="md" showTotal />`;

    protected readonly responsiveSimpleHtml = `<!-- Medium container (@sm to @md) -->
<div class="max-w-lg">
    <pi-pagination [(page)]="narrowPage" [(pageSize)]="narrowPageSize" [total]="648" />
</div>

<!-- Narrow container (below @sm) -->
<div class="max-w-xs">
    <pi-pagination [(page)]="narrowPage" [(pageSize)]="narrowPageSize" [total]="648" />
</div>

<!-- Simple compact mode -->
<pi-pagination [(page)]="simplePage" [total]="240" [pageSize]="20" simple />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'page',
            kind: 'model',
            type: 'number',
            defaultValue: '1',
            description: 'Current 1-based page number (supports two-way binding).',
        },
        {
            name: 'pageSize',
            kind: 'model',
            type: 'number',
            defaultValue: '20',
            description: 'Number of items per page (supports two-way binding and custom numeric input).',
        },
        {
            name: 'total',
            kind: 'input',
            type: 'number',
            defaultValue: '0',
            description: 'Total number of items across all pages.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'Control height (32px for sm, 36px for md).',
        },
        {
            name: 'simple',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Compact input mode (2 / 12).',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Disables all pagination controls.',
        },
        {
            name: 'showTotal',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Appends the current item range summary (e.g. 1–20 of 240) to the left section.',
        },
        {
            name: 'showSizeChanger',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Kept for backwards compatibility; the left section always includes the editable page-size combobox.',
        },
        {
            name: 'pageSizeOptions',
            kind: 'input',
            type: 'ReadonlyArray<number>',
            defaultValue: '[10, 20, 50, 100]',
            description: 'Preset options shown in the page-size dropdown.',
        },
    ];
}
