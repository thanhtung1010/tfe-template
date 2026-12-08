import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IPiTimelineItem, PiTimeline } from 'pi/timeline';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-timeline-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTimeline],
    templateUrl: './timeline-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineDemoPageComponent {
    protected readonly items: readonly IPiTimelineItem[] = [
        { title: 'Build triggered', timestamp: '10:00 AM', description: 'Started production build pipeline for v2.4.0.', tone: 'primary', icon: 'pi-sparkles' },
        { title: 'Unit tests passed', timestamp: '10:04 AM', description: 'All 148 component specs passed with 0 warnings.', tone: 'success' },
        { title: 'Bundle size warning', timestamp: '10:06 AM', description: 'Docs chunk exceeded 240 kB budget threshold.', tone: 'warning' },
        { title: 'Staging deploy failed', timestamp: '10:09 AM', description: 'Health check timed out on port 8080.', tone: 'error', icon: 'pi-error-circle' },
    ];

    protected readonly code = `<pi-timeline [items]="items" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiTimelineItem[]', defaultValue: '[]', description: 'Chronological timeline events.' },
    ];
}
