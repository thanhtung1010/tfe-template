import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { BreadcrumbComponent, BreadcrumbItemComponent, IBreadcrumbItem } from 'pi/breadcrumb';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-breadcrumb-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, BreadcrumbComponent, BreadcrumbItemComponent],
    templateUrl: './breadcrumb-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbDemoPageComponent {
    protected readonly lastClicked = signal<string | null>(null);

    protected readonly basicItems: readonly IBreadcrumbItem[] = [
        { label: 'Home' },
        { label: 'Products' },
        { label: 'Electronics' },
        { label: 'Wireless Headphones' },
    ];

    protected readonly chevronItems: readonly IBreadcrumbItem[] = [
        { label: 'Dashboard' },
        { label: 'Workspace' },
        { label: 'Design System' },
        { label: 'Navigation' },
    ];

    protected readonly iconItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', icon: 'pi-home' },
        { label: 'Projects', icon: 'pi-folder' },
        { label: 'UI Library', icon: 'pi-layers' },
        { label: 'Breadcrumb', icon: 'pi-file-text' },
    ];

    protected readonly overflowItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', icon: 'pi-home' },
        { label: 'Organization' },
        { label: 'Design System' },
        { label: 'Components' },
        { label: 'Navigation' },
        { label: 'Breadcrumb' },
    ];

    protected readonly separatorsHtml = `<pi-breadcrumb [items]="basicItems" />
<pi-breadcrumb [items]="chevronItems" separator="chevron" />`;

    protected readonly iconsHtml = `<pi-breadcrumb [items]="iconItems" separator="chevron" />

<!-- Declarative composition -->
<pi-breadcrumb separator="chevron">
    <pi-breadcrumb-item label="Overview" icon="pi-home" routerLink="/overview" />
    <span aria-hidden="true" class="text-pi-text-disabled">/</span>
    <pi-breadcrumb-item label="Breadcrumb" icon="pi-file-text" active />
</pi-breadcrumb>`;

    protected readonly overflowHtml = `<pi-breadcrumb [items]="overflowItems" [maxItems]="3" />
<pi-breadcrumb [items]="overflowItems" [maxItems]="3" separator="chevron" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'items',
            kind: 'input',
            type: 'ReadonlyArray<IBreadcrumbItem>',
            defaultValue: '[]',
            description: 'Data-driven list of breadcrumb items.',
        },
        {
            name: 'separator',
            kind: 'input',
            type: "'/' | 'chevron' | string",
            defaultValue: "'/'",
            description: 'Separator character or built-in chevron icon.',
        },
        {
            name: 'maxItems',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'Collapses middle items into an interactive ellipsis when exceeded.',
        },
        {
            name: 'ariaLabel',
            kind: 'input',
            type: 'string',
            defaultValue: "'Breadcrumb'",
            description: 'Accessible label for the navigation landmark.',
        },
        {
            name: 'itemClick',
            kind: 'output',
            type: 'IBreadcrumbItem',
            defaultValue: '—',
            description: 'Emits when a non-disabled breadcrumb item is clicked.',
        },
    ];

    protected onItemClick(item: IBreadcrumbItem): void {
        this.lastClicked.set(item.label);
    }
}
