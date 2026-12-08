import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import {
    SkeletonAvatarComponent,
    SkeletonButtonComponent,
    SkeletonComponent,
    SkeletonInputComponent,
} from 'pi/skeleton';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-skeleton-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        SkeletonComponent,
        SkeletonAvatarComponent,
        SkeletonButtonComponent,
        SkeletonInputComponent,
        ButtonComponent,
    ],
    templateUrl: './skeleton-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonDemoPageComponent {
    protected readonly loading = signal(true);
    protected readonly active = signal(true);

    protected readonly basicHtml = `<pi-skeleton [rows]="3" />
<pi-skeleton avatar [rows]="3" active />`;

    protected readonly elementsHtml = `<pi-skeleton-avatar size="sm" active />
<pi-skeleton-avatar size="md" active />
<pi-skeleton-avatar size="lg" active />
<pi-skeleton-button size="md" active />
<pi-skeleton-button size="lg" active />
<pi-skeleton-input size="lg" active />`;

    protected readonly toggleHtml = `<pi-skeleton [loading]="loading()" [active]="active()" avatar [rows]="3">
    <div class="rounded-pi-lg border border-pi-border bg-pi-bg-subtle p-4">
        <h4 class="text-sm font-semibold text-pi-text">Workspace Ready</h4>
        <p class="mt-1 text-sm text-pi-text-secondary">
            Your dashboard metrics and recent activity have finished loading.
        </p>
    </div>
</pi-skeleton>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'loading',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Displays the skeleton when true, or projected content when false.',
        },
        {
            name: 'active',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Enables the pulse/shimmer animation.',
        },
        {
            name: 'avatar',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Shows a circular avatar placeholder beside the text rows.',
        },
        {
            name: 'avatarSize',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'md'",
            description: 'Avatar placeholder size (32px, 40px, 48px).',
        },
        {
            name: 'title',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Renders a wider title placeholder bar above text rows.',
        },
        {
            name: 'rows',
            kind: 'input',
            type: 'number',
            defaultValue: '3',
            description: 'Number of paragraph rows (last row is automatically shorter).',
        },
    ];

    protected toggleLoading(): void {
        this.loading.update((v) => !v);
    }

    protected toggleActive(): void {
        this.active.update((v) => !v);
    }
}
