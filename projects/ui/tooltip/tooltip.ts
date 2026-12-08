import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    effect,
    inject,
    input,
    signal,
    viewChild,
} from '@angular/core';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from 'pi/internal/overlay';

@Component({
    selector: 'pi-tooltip',
    template: `
        <span
            #triggerRef
            class="inline-flex"
            (mouseenter)="show()"
            (mouseleave)="hide()"
            (focusin)="show()"
            (focusout)="hide()"
        >
            <ng-content />
        </span>

        @if (visible() && text()) {
            <div
                #panelRef
                role="tooltip"
                class="pointer-events-none fixed z-50 rounded-pi-sm bg-pi-tooltip-bg px-2.5 py-1.5 text-xs font-medium text-pi-tooltip-fg shadow-md"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
            >
                {{ text() }}
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-block',
    },
})
export class PiTooltip {
    private readonly _overlay = inject(PiOverlayService);

    readonly text = input<string>('');
    readonly placement = input<PI_OVERLAY_PLACEMENT>('top');

    protected readonly visible = signal(false);
    protected readonly coords = signal({ top: -9999, left: -9999 });

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    constructor() {
        effect(() => {
            if (!this.visible()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, this.placement(), 8);
            this.coords.set({ top: pos.top, left: pos.left });
        });
    }

    protected show(): void {
        this.visible.set(true);
    }

    protected hide(): void {
        this.visible.set(false);
    }
}
