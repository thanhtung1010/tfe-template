import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import {
    PiNotificationContainer,
    PiNotificationService,
    PiToastPlacement,
} from 'pi/notification';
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

    protected readonly lastCallback = signal('None yet');

    protected readonly code = `await this._notification.success('Saved', 'Workspace synced.', { placement: 'bottom-right', duration: 3000 });
console.log('Notification closed!');`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'method', type: '(options: IPiNotificationOptions, args?: IPiNotificationArgs) => Promise<PiToastCloseReason>', defaultValue: '—', description: 'Opens a notification card and resolves when it closes.' },
        { name: 'info / success / warning / error', kind: 'method', type: '(title: string, description?: string, args?: number | IPiNotificationArgs) => Promise<PiToastCloseReason>', defaultValue: '4500ms', description: 'Shortcut helpers returning a close Promise.' },
        { name: 'IPiNotificationArgs.placement', kind: 'input', type: 'PiToastPlacement', defaultValue: "'top-right'", description: 'top | top-left | top-right | bottom | bottom-left | bottom-right.' },
        { name: 'IPiNotificationArgs.closable', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Shows or hides the close button.' },
    ];

    protected async show(type: 'info' | 'success' | 'warning' | 'error'): Promise<void> {
        const reason = await this._notification.open({
            type,
            title: `${type.toUpperCase()} Notification`,
            description: 'Production build #412 completed with all SSR checks passing.',
            actionText: type === 'success' ? 'View Logs' : undefined,
        });
        this.lastCallback.set(`${type} closed (${reason})`);
    }

    protected async showPlaced(placement: PiToastPlacement): Promise<void> {
        const reason = await this._notification.info(
            `Placed at ${placement}`,
            'Dismiss manually or wait for auto-close to resolve the Promise.',
            { placement, duration: 3000, closable: true }
        );
        this.lastCallback.set(`${placement} closed (${reason})`);
    }
}
