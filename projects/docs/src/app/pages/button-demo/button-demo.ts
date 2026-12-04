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

    protected readonly sizesShapesHtml = `<button pi-button variant="primary" size="sm">Small</button>
<button pi-button variant="primary" size="md">Medium</button>
<button pi-button variant="primary" size="lg">Large</button>
<button pi-button variant="primary" shape="round" icon="rocket">Launch</button>
<button pi-button variant="default" shape="circle" icon="search" aria-label="Search"></button>`;

    protected readonly iconsLoadingHtml = `<button pi-button variant="primary" icon="rocket">Start Icon</button>
<button pi-button variant="default" icon="sparkles" iconPosition="end">End Icon</button>
<button pi-button variant="primary" [loading]="loading()" (click)="onToggleLoading()">
    {{ loadingLabel() }}
</button>
<button pi-button variant="primary" danger>Danger</button>
<button pi-button variant="primary" ghost>Ghost</button>
<button pi-button variant="default" disabled>Disabled</button>`;

    protected readonly blockAnchorHtml = `<button pi-button variant="primary" block>Block Primary Button</button>
<a pi-button variant="link" href="https://angular.dev" target="_blank" rel="noopener">
    External Link Button
</a>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'primary' | 'default' | 'dashed' | 'text' | 'link'",
            defaultValue: "'default'",
            description: 'Visual style variant matching ng-zorro-antd button types.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'md'",
            description: 'Button height, horizontal padding, and font size.',
        },
        {
            name: 'shape',
            kind: 'input',
            type: "'default' | 'circle' | 'round'",
            defaultValue: "'default'",
            description: 'Border radius preset for standard, pill, or circular icon buttons.',
        },
        {
            name: 'danger',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Applies destructive/error color tokens.',
        },
        {
            name: 'ghost',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Makes background transparent with colored border and text.',
        },
        {
            name: 'block',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Expands button width to 100% of its parent container.',
        },
        {
            name: 'loading',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Displays built-in spinning pi-svg-loader icon and disables interaction.',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Disables clicks and sets native/ARIA disabled attributes.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Icon name passed directly to <pi-svg-loader>.',
        },
        {
            name: 'iconPosition',
            kind: 'input',
            type: "'start' | 'end'",
            defaultValue: "'start'",
            description: 'Placement of the icon relative to button content.',
        },
    ];

    protected onToggleLoading(): void {
        if (this.loading()) return;
        this.loading.set(true);
        setTimeout(() => this.loading.set(false), 1500);
    }
}
