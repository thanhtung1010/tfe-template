import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PI_ICON_SPARKLES, SvgLoaderService } from 'pi/svg-loader';
import { TagComponent } from 'pi/tag';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tag-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, TagComponent, ButtonComponent],
    templateUrl: './tag-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TagDemoPageComponent {
    protected readonly tags = signal<readonly string[]>(['Angular', 'Signals', 'Tailwind v4']);
    protected readonly selectedFilter = signal(true);
    protected readonly unselectedFilter = signal(false);

    protected readonly variantsHtml = `<!-- Subtle -->
<pi-tag variant="default">Default</pi-tag>
<pi-tag variant="primary">Primary</pi-tag>
<pi-tag variant="success">Success</pi-tag>
<pi-tag variant="warning">Warning</pi-tag>
<pi-tag variant="error">Error</pi-tag>
<pi-tag variant="info">Info</pi-tag>

<!-- Bordered -->
<pi-tag variant="default" bordered>Default</pi-tag>
<pi-tag variant="primary" bordered>Primary</pi-tag>
<pi-tag variant="success" bordered>Success</pi-tag>
<pi-tag variant="warning" bordered>Warning</pi-tag>
<pi-tag variant="error" bordered>Error</pi-tag>
<pi-tag variant="info" bordered>Info</pi-tag>`;

    protected readonly statesHtml = `<pi-tag variant="primary" bordered icon="sparkles">With Icon</pi-tag>
<pi-tag variant="info" bordered closable (closed)="onRemove(tag)">Closable</pi-tag>
<pi-tag checkable [(checked)]="selectedFilter">Selected</pi-tag>
<pi-tag checkable [(checked)]="unselectedFilter">Unchecked</pi-tag>
<pi-tag bordered disabled>Disabled</pi-tag>`;

    protected readonly sizesHtml = `<pi-tag size="sm" variant="primary" bordered>Small (24px)</pi-tag>
<pi-tag size="md" variant="primary" bordered>Medium (28px)</pi-tag>
<pi-tag size="sm" variant="default" bordered closable>Remove sm</pi-tag>
<pi-tag size="md" variant="default" bordered closable>Remove md</pi-tag>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'",
            defaultValue: "'default'",
            description: 'Semantic color palette for the tag.',
        },
        {
            name: 'appearance',
            kind: 'input',
            type: "'subtle' | 'bordered'",
            defaultValue: "'subtle'",
            description: 'Tinted subtle fill or bordered outline style.',
        },
        {
            name: 'bordered',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Shorthand to enable bordered appearance.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'Tag height (24px or 28px) and text scale.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Optional leading icon name rendered via <pi-svg-loader>.',
        },
        {
            name: 'closable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Displays a close button that hides the tag and emits closed.',
        },
        {
            name: 'checkable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Enables interactive toggle selection.',
        },
        {
            name: 'checked',
            kind: 'model',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Two-way checked state when checkable is enabled.',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Disables interaction and applies muted styling.',
        },
        {
            name: 'closed',
            kind: 'output',
            type: 'void',
            defaultValue: '—',
            description: 'Emits when the close button is clicked.',
        },
    ];

    constructor(svgService: SvgLoaderService) {
        svgService.registerIcons({
            sparkles: PI_ICON_SPARKLES,
        });
    }

    protected onRemoveTag(tag: string): void {
        this.tags.update((list) => list.filter((item) => item !== tag));
    }

    protected onResetTags(): void {
        this.tags.set(['Angular', 'Signals', 'Tailwind v4']);
    }
}
