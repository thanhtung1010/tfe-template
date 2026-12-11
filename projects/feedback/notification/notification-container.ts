import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from '@pi/base/button';
import { IconComponent } from '@pi/base/icon';
import { PiNotificationService } from './notification.service';
import {
    IPiNotificationItem,
    PI_NOTIFICATION_TYPE,
    PiToastPlacement,
} from './notification.types';

const TYPE_ICON: Record<PI_NOTIFICATION_TYPE, string> = {
    info: 'info',
    success: 'circle-check',
    warning: 'circle-alert',
    error: 'circle-x',
};

const PLACEMENT_ORDER: readonly PiToastPlacement[] = [
    'top',
    'top-left',
    'top-right',
    'bottom',
    'bottom-left',
    'bottom-right',
];

@Component({
    selector: 'pi-notification-container',
    imports: [ButtonComponent, IconComponent],
    template: `
        @for (group of groups(); track group.placement) {
            <div aria-live="polite" [class]="group.containerClasses">
                @for (item of group.items; track item.id) {
                    <div
                        role="alert"
                        animate.enter="pi-notification-enter"
                        animate.leave="pi-notification-leave"
                        class="pi-notification"
                    >
                        <div class="pi-notification-header">
                            <div class="pi-notification-title-row">
                                <pi-icon [name]="item.icon" [size]="18" [class]="item.iconClass" />
                                <h4 class="pi-notification-title">{{ item.title }}</h4>
                            </div>
                            @if (item.closable) {
                                <button
                                    pi-button
                                    variant="text"
                                    size="sm"
                                    icon="x"
                                    type="button"
                                    aria-label="Close notification"
                                    class="pi-notification-close"
                                    (click)="dismiss(item.id)"
                                ></button>
                            }
                        </div>

                        @if (item.description) {
                            <p class="pi-notification-desc">
                                {{ item.description }}
                            </p>
                        }

                        @if (item.actionText) {
                            <div class="pi-notification-actions">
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
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiNotificationContainer {
    private readonly _service = inject(PiNotificationService);

    protected readonly groups = computed(() => {
        const list = this._service.notifications();
        const byPlacement = new Map<
            PiToastPlacement,
            Array<ReturnType<typeof this._decorateItem>>
        >();

        for (const n of list) {
            const arr = byPlacement.get(n.placement) ?? [];
            arr.push(this._decorateItem(n));
            byPlacement.set(n.placement, arr);
        }

        return PLACEMENT_ORDER.filter((p) => byPlacement.has(p)).map((placement) => ({
            placement,
            containerClasses: `pi-notification-stack pi-notification-stack--${placement}`,
            items: byPlacement.get(placement)!,
        }));
    });

    protected dismiss(id: number): void {
        this._service.remove(id, 'manual');
    }

    protected triggerAction(item: IPiNotificationItem): void {
        item.onAction?.();
        this._service.remove(item.id, 'manual');
    }

    private _decorateItem(n: IPiNotificationItem) {
        return {
            ...n,
            icon: TYPE_ICON[n.type],
            iconClass: `pi-notification-icon pi-notification-icon--${n.type}`,
        };
    }
}
