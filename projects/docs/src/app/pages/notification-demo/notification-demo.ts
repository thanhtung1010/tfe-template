import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiNotificationContainer, PiNotificationService } from 'pi/notification';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-notification-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiNotificationContainer, ButtonComponent],
    templateUrl: './notification-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationDemoPageComponent {
    private readonly _notification = inject(PiNotificationService);

    protected readonly code = `this._notification.success('Deployment Succeeded', 'Build #412 is live on edge-us-west.');`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'method', type: '(options: IPiNotificationOptions) => number', defaultValue: '—', description: 'Opens a rich top-right notification card.' },
        { name: 'info / success / warning / error', kind: 'method', type: '(title: string, description?: string, durationMs?: number) => number', defaultValue: '4500ms', description: 'Shortcut helpers.' },
    ];

    protected show(type: 'info' | 'success' | 'warning' | 'error'): void {
        this._notification.open({
            type,
            title: `${type.toUpperCase()} Notification`,
            description: 'Production build #412 completed with all SSR checks passing.',
            actionText: type === 'success' ? 'View Logs' : undefined,
        });
    }
}
