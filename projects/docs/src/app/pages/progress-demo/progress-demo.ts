import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { ProgressComponent } from 'pi/progress';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-progress-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, ProgressComponent, ButtonComponent],
    templateUrl: './progress-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressDemoPageComponent {
    protected readonly dynamicPercent = signal(65);

    protected readonly linearHtml = `<pi-progress [percent]="65" />
<pi-progress [percent]="100" status="success" />
<pi-progress [percent]="75" status="warning" />
<pi-progress [percent]="40" status="error" />`;

    protected readonly sizesHtml = `<pi-progress [percent]="58" size="sm" />
<pi-progress [percent]="72" size="md" />
<pi-progress [percent]="68" labelPosition="inside" />`;

    protected readonly circleHtml = `<pi-progress type="circle" size="sm" [percent]="65" />
<pi-progress type="circle" size="sm" [percent]="100" status="success" />
<pi-progress type="circle" size="sm" [percent]="40" status="error" />
<pi-progress type="circle" size="md" [percent]="dynamicPercent()" />
<pi-progress type="circle" size="md" [percent]="100" status="success" />
<pi-progress type="circle" size="md" [percent]="40" status="error" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'type',
            kind: 'input',
            type: "'line' | 'circle'",
            defaultValue: "'line'",
            description: 'Progress indicator shape.',
        },
        {
            name: 'percent',
            kind: 'input',
            type: 'number',
            defaultValue: '0',
            description: 'Completion percentage (automatically clamped between 0 and 100).',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'default' | 'success' | 'warning' | 'error'",
            defaultValue: "'default'",
            description: 'Semantic color and status icon.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'Track height (4px/8px for line) or ring diameter (64px/96px for circle).',
        },
        {
            name: 'showInfo',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Displays percentage readout or status icon.',
        },
        {
            name: 'labelPosition',
            kind: 'input',
            type: "'outside' | 'inside'",
            defaultValue: "'outside'",
            description: 'Percentage label placement for linear progress bars.',
        },
    ];

    protected adjustPercent(delta: number): void {
        this.dynamicPercent.update((v) => Math.min(100, Math.max(0, v + delta)));
    }
}
