import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { IconComponent } from 'pi/icon';
import { PiMessageService } from './message.service';
import { PI_MESSAGE_TYPE } from './message.types';

const TYPE_ICON: Record<PI_MESSAGE_TYPE, string> = {
    info: 'info',
    success: 'circle-check',
    warning: 'circle-alert',
    error: 'circle-x',
    loading: 'loader-circle',
};

const TYPE_COLOR: Record<PI_MESSAGE_TYPE, string> = {
    info: 'text-pi-info',
    success: 'text-pi-success',
    warning: 'text-pi-warning',
    error: 'text-pi-error',
    loading: 'text-pi-primary animate-spin',
};

@Component({
    selector: 'pi-message-container',
    imports: [IconComponent],
    template: `
        <div
            aria-live="polite"
            class="pointer-events-none fixed inset-x-0 top-5 z-50 flex flex-col items-center gap-2.5 px-4"
        >
            @for (item of rendered(); track item.id) {
                <div
                    role="status"
                    animate.enter="pi-message-enter"
                    animate.leave="pi-message-leave"
                    class="pointer-events-auto flex items-center gap-2.5 rounded-pi-lg border border-pi-border-strong bg-pi-surface px-4 py-2.5 text-[13px] font-medium text-pi-text shadow-lg"
                >
                    <pi-icon [name]="item.icon" [size]="16" [class]="item.iconClass" />
                    <span>{{ item.content }}</span>
                </div>
            }
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiMessageContainer {
    private readonly _service = inject(PiMessageService);

    protected readonly rendered = computed(() =>
        this._service.messages().map((m) => ({
            ...m,
            icon: TYPE_ICON[m.type],
            iconClass: `shrink-0 ${TYPE_COLOR[m.type]}`,
        }))
    );
}
