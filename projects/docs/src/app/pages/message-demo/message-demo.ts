import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiMessageContainer, PiMessageService } from 'pi/message';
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

    protected readonly code = `this._message.success('Changes saved to production workspace.');`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'info / success / warning / error', kind: 'method', type: '(content: string, durationMs?: number) => number', defaultValue: '3000ms', description: 'Shows a top-center toast.' },
        { name: 'loading', kind: 'method', type: '(content: string, durationMs?: number) => number', defaultValue: '0ms', description: 'Shows a spinner toast.' },
    ];

    protected trigger(type: 'info' | 'success' | 'warning' | 'error' | 'loading'): void {
        if (type === 'loading') {
            const id = this._message.loading('Syncing design tokens…', 1800);
            void id;
            return;
        }
        this._message[type](`This is a ${type} message toast.`);
    }
}
