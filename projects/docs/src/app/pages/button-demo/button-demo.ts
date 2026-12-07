import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-button-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, ButtonComponent],
    templateUrl: './button-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonDemoPageComponent {
    protected readonly loading = signal(false);
    protected readonly loadingLabel = computed(() =>
        this.loading() ? 'Saving...' : 'Click to Load'
    );

    protected readonly variantsHtml = `<button pi-button variant="primary">Primary</button>
<button pi-button variant="default">Default</button>
<button pi-button variant="dashed">Dashed</button>
<button pi-button variant="text">Text</button>
<button pi-button variant="link">Link</button>`;

    protected readonly sizesShapesHtml = `<button pi-button variant="primary" size="sm">Small (32px)</button>
<button pi-button variant="primary" size="md">Medium (36px)</button>
<button pi-button variant="primary" size="lg">Large (40px)</button>
<button pi-button variant="primary" shape="round" icon="rocket">Launch</button>
<button pi-button variant="default" shape="circle" icon="search" aria-label="Search"></button>`;

    protected readonly iconsLoadingHtml = `<button pi-button variant="primary" icon="rocket">Start Icon</button>
<button pi-button variant="default" icon="sparkles" iconPosition="end">End Icon</button>
<button pi-button variant="primary" [loading]="loading()" (click)="onToggleLoading()">
    {{ loadingLabel() }}
</button>
<button pi-button variant="primary" danger>Danger</button>
<button pi-button variant="default" danger>Danger Default</button>
<button pi-button variant="primary" ghost>Ghost</button>
<button pi-button variant="default" disabled>Disabled</button>`;

    protected readonly blockAnchorHtml = `<button pi-button variant="primary" size="lg" block>Block Primary Button (40px)</button>
<a pi-button variant="link" href="https://angular.dev" target="_blank" rel="noopener">
    External Link Button
</a>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'primary' | 'default' | 'dashed' | 'text' | 'link'",
            defaultValue: "'default'",
            description: 'Visual button style variant.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'md'",
            description: 'Strict 4px scale: sm 32px, md 36px, lg 40px max.',
        },
        {
            name: 'shape',
            kind: 'input',
            type: "'default' | 'circle' | 'round'",
            defaultValue: "'default'",
            description: 'Standard (8px), pill round, or circular icon shape.',
        },
        {
            name: 'danger',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Applies destructive error tokens.',
        },
        {
            name: 'ghost',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Transparent fill with colored border and ink.',
        },
        {
            name: 'block',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Expands width to 100% of parent container.',
        },
        {
            name: 'loading',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Shows spinner via pi-svg-loader and locks interaction.',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Disables clicks and sets native/ARIA state.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Icon name passed to <pi-svg-loader>.',
        },
        {
            name: 'iconPosition',
            kind: 'input',
            type: "'start' | 'end'",
            defaultValue: "'start'",
            description: 'Icon placement around button content.',
        },
    ];

    protected onToggleLoading(): void {
        if (this.loading()) return;
        this.loading.set(true);
        setTimeout(() => this.loading.set(false), 1500);
    }
}
