import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
    PI_ICON_CHECK_CIRCLE,
    PI_ICON_ERROR_CIRCLE,
    PI_ICON_INFO_CIRCLE,
    PI_ICON_SPINNER,
    PI_ICON_WARNING_CIRCLE,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { PiMessageService } from './message.service';
import { PI_MESSAGE_TYPE } from './message.types';

const TYPE_ICON: Record<PI_MESSAGE_TYPE, string> = {
    info: 'pi-info-circle',
    success: 'pi-check-circle',
    warning: 'pi-warning-circle',
    error: 'pi-error-circle',
    loading: 'pi-spinner',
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
    imports: [SvgLoaderComponent],
    template: `
        <div
            aria-live="polite"
            class="pointer-events-none fixed inset-x-0 top-5 z-50 flex flex-col items-center gap-2.5 px-4"
        >
            @for (item of rendered(); track item.id) {
                <div
                    role="status"
                    class="pointer-events-auto flex items-center gap-2.5 rounded-pi-lg border border-pi-border-strong bg-pi-surface px-4 py-2.5 text-[13px] font-medium text-pi-text shadow-lg"
                >
                    <pi-svg-loader [name]="item.icon" [size]="16" [class]="item.iconClass" />
                    <span>{{ item.content }}</span>
                </div>
            }
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiMessageContainer {
    private readonly _service = inject(PiMessageService);
    private readonly _svgService = inject(SvgLoaderService);

    constructor() {
        this._svgService.registerIcons({
            'pi-info-circle': PI_ICON_INFO_CIRCLE,
            'pi-check-circle': PI_ICON_CHECK_CIRCLE,
            'pi-warning-circle': PI_ICON_WARNING_CIRCLE,
            'pi-error-circle': PI_ICON_ERROR_CIRCLE,
            'pi-spinner': PI_ICON_SPINNER,
        });
    }

    protected readonly rendered = computed(() =>
        this._service.messages().map((m) => ({
            ...m,
            icon: TYPE_ICON[m.type],
            iconClass: `shrink-0 ${TYPE_COLOR[m.type]}`,
        }))
    );
}
