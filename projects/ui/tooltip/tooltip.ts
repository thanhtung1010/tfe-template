import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    computed,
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
                [animate.enter]="enterClass()"
                [animate.leave]="leaveClass()"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
                [style.transform-origin]="coords().transformOrigin"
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
    protected readonly coords = signal<{
        top: number;
        left: number;
        transformOrigin: string;
        axis: 'x' | 'y' | null;
    }>({
        top: -9999,
        left: -9999,
        transformOrigin: 'bottom center',
        axis: null,
    });
    private readonly _axis = computed<'x' | 'y'>(() => {
        const resolved = this.coords().axis;
        if (resolved) return resolved;
        const p = this.placement();
        return p === 'left' || p === 'right' ? 'x' : 'y';
    });
    protected readonly enterClass = computed(() =>
        this._axis() === 'x' ? 'pi-unroll-x-enter' : 'pi-unroll-down-enter'
    );
    protected readonly leaveClass = computed(() =>
        this._axis() === 'x' ? 'pi-unroll-x-leave' : 'pi-unroll-down-leave'
    );

    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    constructor() {
        effect(() => {
            if (!this.visible()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, this.placement(), 8);
            this.coords.set({
                top: pos.top,
                left: pos.left,
                transformOrigin: pos.transformOrigin,
                axis: pos.axis,
            });
        });
    }

    protected show(): void {
        this.visible.set(true);
    }

    protected hide(): void {
        this.visible.set(false);
    }
}
