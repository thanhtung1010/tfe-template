import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { PiNotificationService } from './notification.service';
import { IPiNotificationItem, PI_NOTIFICATION_TYPE } from './notification.types';

const TYPE_ICON: Record<PI_NOTIFICATION_TYPE, string> = {
    info: 'info',
    success: 'circle-check',
    warning: 'circle-alert',
    error: 'circle-x',
};

const TYPE_COLOR: Record<PI_NOTIFICATION_TYPE, string> = {
    info: 'text-pi-info',
    success: 'text-pi-success',
    warning: 'text-pi-warning',
    error: 'text-pi-error',
};

@Component({
    selector: 'pi-notification-container',
    imports: [ButtonComponent, IconComponent],
    template: `
        <div
            aria-live="polite"
            class="pointer-events-none fixed right-5 top-5 z-50 flex w-full max-w-sm flex-col gap-3"
        >
            @for (item of rendered(); track item.id) {
                <div
                    role="alert"
                    animate.enter="pi-notification-enter"
                    animate.leave="pi-notification-leave"
                    class="pointer-events-auto flex flex-col gap-2.5 rounded-pi-xl border border-pi-border-strong bg-pi-surface p-4 shadow-xl"
                >
                    <div class="flex items-start justify-between gap-3">
                        <div class="flex items-center gap-2.5">
                            <pi-icon [name]="item.icon" [size]="18" [class]="item.iconClass" />
                            <h4 class="text-sm font-semibold text-pi-text">{{ item.title }}</h4>
                        </div>
                        <button
                            pi-button
                            variant="text"
                            size="sm"
                            icon="x"
                            type="button"
                            aria-label="Close notification"
                            class="!h-6 !w-6 shrink-0 text-pi-text-muted"
                            (click)="dismiss(item.id)"
                        ></button>
                    </div>

                    @if (item.description) {
                        <p class="pl-7 text-[13px] leading-relaxed text-pi-text-secondary">
                            {{ item.description }}
                        </p>
                    }

                    @if (item.actionText) {
                        <div class="flex justify-end gap-2 pt-1">
                            <button
                                pi-button
                                variant="primary"
                                size="sm"
                                type="button"
                                (click)="triggerAction(item)"
                            >
                                {{ item.actionText }}
                            </button>
                        </div>
                    }
                </div>
            }
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiNotificationContainer {
    private readonly _service = inject(PiNotificationService);

    protected readonly rendered = computed(() =>
        this._service.notifications().map((n) => ({
            ...n,
            icon: TYPE_ICON[n.type],
            iconClass: `shrink-0 ${TYPE_COLOR[n.type]}`,
        }))
    );

    protected dismiss(id: number): void {
        this._service.remove(id);
    }

    protected triggerAction(item: IPiNotificationItem): void {
        item.onAction?.();
        this._service.remove(item.id);
    }
}
