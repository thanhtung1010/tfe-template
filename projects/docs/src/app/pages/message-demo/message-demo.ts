import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiMessageContainer, PiMessageService, PiToastPlacement } from 'pi/message';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-message-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiMessageContainer, ButtonComponent],
    templateUrl: './message-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageDemoPageComponent {
    private readonly _message = inject(PiMessageService);

    protected readonly lastCallback = signal('None yet');

    protected readonly code = `await this._message.success('Saved!', { placement: 'bottom-right', duration: 2500, closable: true });
console.log('Message closed!');`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'info / success / warning / error', kind: 'method', type: '(content: string, args?: number | IPiMessageArgs) => Promise<PiToastCloseReason>', defaultValue: '3000ms', description: 'Shows a toast and resolves after it closes.' },
        { name: 'loading', kind: 'method', type: '(content: string, args?: number | IPiMessageArgs) => Promise<PiToastCloseReason>', defaultValue: '0ms', description: 'Shows a spinner toast.' },
        { name: 'IPiMessageArgs.placement', kind: 'input', type: 'PiToastPlacement', defaultValue: "'top'", description: 'top | top-left | top-right | bottom | bottom-left | bottom-right.' },
        { name: 'IPiMessageArgs.closable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Renders a close button on the message.' },
    ];

    protected async trigger(
        type: 'info' | 'success' | 'warning' | 'error' | 'loading'
    ): Promise<void> {
        if (type === 'loading') {
            const reason = await this._message.loading('Syncing design tokens…', 1800);
            this.lastCallback.set(`loading closed (${reason})`);
            return;
        }
        const reason = await this._message[type](`This is a ${type} message toast.`);
        this.lastCallback.set(`${type} closed (${reason})`);
    }

    protected async triggerPlaced(placement: PiToastPlacement): Promise<void> {
        const reason = await this._message.info(`Message at ${placement}`, {
            placement,
            duration: 2500,
            closable: true,
        });
        this.lastCallback.set(`${placement} closed (${reason})`);
    }
}
