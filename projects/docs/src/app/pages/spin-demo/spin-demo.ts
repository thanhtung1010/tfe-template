import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { SpinComponent } from 'pi/spin';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-spin-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, SpinComponent, ButtonComponent],
    templateUrl: './spin-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinDemoPageComponent {
    protected readonly overlaySpinning = signal(true);

    protected readonly sizesHtml = `<pi-spin size="sm" />
<pi-spin size="md" />
<pi-spin size="lg" />`;

    protected readonly tipHtml = `<pi-spin size="md" tip="Loading data..." />
<pi-spin size="lg" tip="Syncing workspace..." />`;

    protected readonly overlayHtml = `<pi-spin [spinning]="overlaySpinning()" overlay tip="Loading content...">
    <div class="rounded-pi-lg border border-pi-border bg-pi-bg-subtle p-6">
        <h3 class="text-base font-semibold text-pi-text">Analytics Overview</h3>
        <p class="mt-1 text-sm text-pi-text-muted">
            Monthly active users and conversion metrics for Q4.
        </p>
    </div>
</pi-spin>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'md'",
            description: 'Spinner diameter: sm (16px), md (24px), lg (36px).',
        },
        {
            name: 'tip',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'Optional status label displayed underneath the spinner.',
        },
        {
            name: 'spinning',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Controls whether the spinner or overlay backdrop is active.',
        },
        {
            name: 'overlay',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Wraps projected content with a translucent loading backdrop.',
        },
    ];

    protected toggleOverlay(): void {
        this.overlaySpinning.update((v) => !v);
    }
}
