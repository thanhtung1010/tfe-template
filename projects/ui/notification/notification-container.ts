import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
    PI_ICON_CHECK_CIRCLE,
    PI_ICON_CLOSE,
    PI_ICON_ERROR_CIRCLE,
    PI_ICON_INFO_CIRCLE,
    PI_ICON_WARNING_CIRCLE,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { PiNotificationService } from './notification.service';
import { IPiNotificationItem, PI_NOTIFICATION_TYPE } from './notification.types';

const TYPE_ICON: Record<PI_NOTIFICATION_TYPE, string> = {
    info: 'pi-info-circle',
    success: 'pi-check-circle',
    warning: 'pi-warning-circle',
    error: 'pi-error-circle',
};

const TYPE_COLOR: Record<PI_NOTIFICATION_TYPE, string> = {
    info: 'text-pi-info',
    success: 'text-pi-success',
    warning: 'text-pi-warning',
    error: 'text-pi-error',
};

@Component({
    selector: 'pi-notification-container',
    imports: [SvgLoaderComponent],
    template: `
        <div
            aria-live="polite"
            class="pointer-events-none fixed right-5 top-5 z-50 flex w-full max-w-sm flex-col gap-3"
        >
            @for (item of rendered(); track item.id) {
                <div
                    role="alert"
                    class="pointer-events-auto flex flex-col gap-2.5 rounded-pi-xl border border-pi-border-strong bg-pi-surface p-4 shadow-xl"
                >
                    <div class="flex items-start justify-between gap-3">
                        <div class="flex items-center gap-2.5">
                            <pi-svg-loader [name]="item.icon" [size]="18" [class]="item.iconClass" />
                            <h4 class="text-sm font-semibold text-pi-text">{{ item.title }}</h4>
                        </div>
                        <button
                            type="button"
                            aria-label="Close notification"
                            class="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-pi-sm text-pi-text-muted transition-colors hover:bg-pi-surface-hover hover:text-pi-text"
                            (click)="dismiss(item.id)"
                        >
                            <pi-svg-loader name="pi-close" [size]="14" />
                        </button>
                    </div>

                    @if (item.description) {
                        <p class="pl-7 text-[13px] leading-relaxed text-pi-text-secondary">
                            {{ item.description }}
                        </p>
                    }

                    @if (item.actionText) {
                        <div class="flex justify-end gap-2 pt-1">
                            <button
                                type="button"
                                class="inline-flex h-8 cursor-pointer items-center justify-center rounded-pi-md bg-pi-primary px-3 text-xs font-semibold text-pi-primary-fg hover:bg-pi-primary-hover"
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
    private readonly _svgService = inject(SvgLoaderService);

    constructor() {
        this._svgService.registerIcons({
            'pi-info-circle': PI_ICON_INFO_CIRCLE,
            'pi-check-circle': PI_ICON_CHECK_CIRCLE,
            'pi-warning-circle': PI_ICON_WARNING_CIRCLE,
            'pi-error-circle': PI_ICON_ERROR_CIRCLE,
            'pi-close': PI_ICON_CLOSE,
        });
    }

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
