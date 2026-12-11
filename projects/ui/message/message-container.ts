import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { PiMessageService } from './message.service';
import { PI_MESSAGE_TYPE, PiToastPlacement } from './message.types';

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

const PLACEMENT_CLASSES: Record<PiToastPlacement, string> = {
    top: 'pointer-events-none fixed inset-x-0 top-5 z-50 flex flex-col items-center gap-2.5 px-4',
    'top-left': 'pointer-events-none fixed left-5 top-5 z-50 flex flex-col items-start gap-2.5',
    'top-right': 'pointer-events-none fixed right-5 top-5 z-50 flex flex-col items-end gap-2.5',
    bottom: 'pointer-events-none fixed inset-x-0 bottom-5 z-50 flex flex-col-reverse items-center gap-2.5 px-4',
    'bottom-left':
        'pointer-events-none fixed bottom-5 left-5 z-50 flex flex-col-reverse items-start gap-2.5',
    'bottom-right':
        'pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col-reverse items-end gap-2.5',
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
    selector: 'pi-message-container',
    imports: [ButtonComponent, IconComponent],
    template: `
        @for (group of groups(); track group.placement) {
            <div aria-live="polite" [class]="group.containerClasses">
                @for (item of group.items; track item.id) {
                    <div
                        role="status"
                        animate.enter="pi-message-enter"
                        animate.leave="pi-message-leave"
                        class="pointer-events-auto flex items-center gap-2.5 rounded-pi-lg border border-pi-border-strong bg-pi-surface px-4 py-2.5 text-[13px] font-medium text-pi-text shadow-lg"
                    >
                        <pi-icon [name]="item.icon" [size]="16" [class]="item.iconClass" />
                        <span>{{ item.content }}</span>
                        @if (item.closable) {
                            <button
                                pi-button
                                variant="text"
                                size="sm"
                                icon="x"
                                type="button"
                                aria-label="Close message"
                                class="!h-5 !w-5 shrink-0 text-pi-text-muted"
                                (click)="dismiss(item.id)"
                            ></button>
                        }
                    </div>
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiMessageContainer {
    private readonly _service = inject(PiMessageService);

    protected readonly groups = computed(() => {
        const list = this._service.messages();
        const byPlacement = new Map<
            PiToastPlacement,
            Array<ReturnType<typeof this._decorateItem>>
        >();

        for (const m of list) {
            const arr = byPlacement.get(m.placement) ?? [];
            arr.push(this._decorateItem(m));
            byPlacement.set(m.placement, arr);
        }

        return PLACEMENT_ORDER.filter((p) => byPlacement.has(p)).map((placement) => ({
            placement,
            containerClasses: PLACEMENT_CLASSES[placement],
            items: byPlacement.get(placement)!,
        }));
    });

    protected dismiss(id: number): void {
        this._service.remove(id, 'manual');
    }

    private _decorateItem(m: ReturnType<PiMessageService['messages']>[number]) {
        return {
            ...m,
            icon: TYPE_ICON[m.type],
            iconClass: `shrink-0 ${TYPE_COLOR[m.type]}`,
        };
    }
}
