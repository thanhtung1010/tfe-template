import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from '@pi/base/button';
import { IconComponent } from '@pi/base/icon';
import { PiMessageService } from './message.service';
import { PI_MESSAGE_TYPE, PiToastPlacement } from './message.types';

const TYPE_ICON: Record<PI_MESSAGE_TYPE, string> = {
    info: 'info',
    success: 'circle-check',
    warning: 'circle-alert',
    error: 'circle-x',
    loading: 'loader-circle',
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
                        class="pi-message"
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
                                class="pi-message-close"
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
            containerClasses: `pi-message-stack pi-message-stack--${placement}`,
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
            iconClass: `pi-message-icon pi-message-icon--${m.type}`,
        };
    }
}
