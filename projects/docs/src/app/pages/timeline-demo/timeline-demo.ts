import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiSwitch } from 'pi/switch';
import { IPiTimelineItem, PI_TIMELINE_STATUS, PiTimeline } from 'pi/timeline';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-timeline-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTimeline, ButtonComponent, PiSwitch],
    templateUrl: './timeline-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineDemoPageComponent {
    protected readonly animated = signal(true);
    protected readonly activeIndex = signal(1);

    protected readonly items: readonly IPiTimelineItem[] = [
        { title: 'Build triggered', timestamp: '10:00 AM', description: 'Started production build pipeline for v2.4.0.', tone: 'primary', icon: 'sparkles' },
        { title: 'Unit tests passed', timestamp: '10:04 AM', description: 'All 148 component specs passed with 0 warnings.', tone: 'success' },
        { title: 'Bundle size warning', timestamp: '10:06 AM', description: 'Docs chunk exceeded 240 kB budget threshold.', tone: 'warning' },
        { title: 'Staging deploy failed', timestamp: '10:09 AM', description: 'Health check timed out on port 8080.', tone: 'error', icon: 'circle-x' },
    ];

    protected readonly statusItems = computed<readonly IPiTimelineItem[]>(() => {
        const active = this.activeIndex();
        const stages = [
            { title: 'Dependencies installed', timestamp: 'Step 1', description: 'Resolved workspace packages and lockfile.' },
            { title: 'Compiling library', timestamp: 'Step 2', description: 'Building Angular FESM and DTS bundles.' },
            { title: 'Running verification', timestamp: 'Step 3', description: 'Checking SSR hydration and bundle budgets.' },
            { title: 'Published artifact', timestamp: 'Step 4', description: 'Uploaded release package to registry.' },
        ];

        return stages.map((stage, idx) => {
            let status: PI_TIMELINE_STATUS = 'wait';
            if (idx < active) status = 'finish';
            else if (idx === active) status = 'process';
            return {
                ...stage,
                status,
            };
        });
    });

    protected readonly isFirstStep = computed(() => this.activeIndex() <= 0);
    protected readonly isLastStep = computed(() => this.activeIndex() >= 3);

    protected readonly code = `<pi-timeline [items]="items" />`;
    protected readonly statusCode = `<pi-timeline [items]="statusItems()" [animated]="animated()" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiTimelineItem[]', defaultValue: '[]', description: 'Chronological timeline events (supports tone, status, icon).' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enables status-jump ring slide and dot/rail transitions.' },
        { name: 'item.status', kind: 'input', type: "'wait' | 'process' | 'finish' | 'error'", defaultValue: 'undefined', description: 'Semantic step status for node styling and active process ring.' },
    ];

    protected prevStatus(): void {
        this.activeIndex.update((i) => Math.max(0, i - 1));
    }

    protected nextStatus(): void {
        this.activeIndex.update((i) => Math.min(3, i + 1));
    }
}
