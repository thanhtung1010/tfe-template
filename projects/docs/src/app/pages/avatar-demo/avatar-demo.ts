import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AvatarComponent, AvatarGroupComponent } from 'pi/avatar';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-avatar-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, AvatarComponent, AvatarGroupComponent],
    templateUrl: './avatar-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarDemoPageComponent {
    protected readonly sizesShapesHtml = `<pi-avatar size="sm" text="JD" tone="primary" />
<pi-avatar size="md" text="JD" tone="primary" />
<pi-avatar size="lg" text="JD" tone="primary" />
<pi-avatar size="xl" text="JD" tone="primary" />

<pi-avatar size="sm" shape="square" text="AK" tone="info" />
<pi-avatar size="md" shape="square" text="AK" tone="info" />
<pi-avatar size="lg" shape="square" text="AK" tone="info" />
<pi-avatar size="xl" shape="square" text="AK" tone="info" />`;

    protected readonly typesHtml = `<pi-avatar size="lg" text="MR" tone="primary" />
<pi-avatar size="lg" text="TS" tone="success" />
<pi-avatar size="lg" tone="default" />
<pi-avatar size="lg" shape="square" tone="warning" />
<pi-avatar size="lg" src="/invalid-avatar.png" text="FB" tone="info" alt="Fallback demo" />`;

    protected readonly groupHtml = `<pi-avatar-group [max]="3" size="md">
    <pi-avatar text="JD" tone="primary" />
    <pi-avatar text="AK" tone="info" />
    <pi-avatar text="MR" tone="success" />
    <pi-avatar text="TS" tone="warning" />
    <pi-avatar text="LP" tone="error" />
    <pi-avatar text="NW" />
</pi-avatar-group>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'src',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Image URL; falls back to text or icon if loading fails.',
        },
        {
            name: 'alt',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'Accessible alternative text for the avatar image.',
        },
        {
            name: 'text',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Initials or short text displayed when no image is shown.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: "'pi-user'",
            description: 'Icon name passed to <pi-svg-loader> when no image or text is set.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg' | 'xl'",
            defaultValue: "'md'",
            description: 'Avatar dimensions (24px, 32px, 40px, or 48px).',
        },
        {
            name: 'shape',
            kind: 'input',
            type: "'circle' | 'square'",
            defaultValue: "'circle'",
            description: 'Border radius preset for the avatar frame.',
        },
        {
            name: 'tone',
            kind: 'input',
            type: "'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'",
            defaultValue: "'default'",
            description: 'Semantic background and foreground tint for initials/icon.',
        },
        {
            name: 'max (AvatarGroup)',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'Maximum visible avatars before rendering a +N overflow counter.',
        },
    ];
}
