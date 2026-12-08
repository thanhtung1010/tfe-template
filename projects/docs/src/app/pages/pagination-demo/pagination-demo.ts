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
    protected readonly basicPage = signal(2);
    protected readonly extendedPage = signal(1);
    protected readonly extendedPageSize = signal(20);
    protected readonly simplePage = signal(2);

    protected readonly basicHtml = `<pi-pagination [(page)]="currentPage" [total]="240" [pageSize]="20" />`;

    protected readonly sizesHtml = `<pi-pagination [page]="2" [total]="240" [pageSize]="20" size="sm" />
<pi-pagination [page]="2" [total]="240" [pageSize]="20" size="md" />`;

    protected readonly extendedSimpleHtml = `<!-- Extended bar -->
<pi-pagination
    [(page)]="extendedPage"
    [(pageSize)]="extendedPageSize"
    [total]="240"
    showTotal
    showSizeChanger
/>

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
            description: 'Number of items per page.',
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
            description: 'Button height (32px for sm, 36px for md).',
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
            description: 'Displays the current item range summary on the left.',
        },
        {
            name: 'showSizeChanger',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Displays the page-size selector.',
        },
        {
            name: 'pageSizeOptions',
            kind: 'input',
            type: 'ReadonlyArray<number>',
            defaultValue: '[10, 20, 50, 100]',
            description: 'Available options in the page-size selector.',
        },
    ];
}
