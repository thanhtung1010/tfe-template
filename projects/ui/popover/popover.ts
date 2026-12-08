import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    effect,
    inject,
    input,
    model,
    signal,
    viewChild,
} from '@angular/core';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from 'pi/internal/overlay';

@Component({
    selector: 'pi-popover',
    template: `
        <span #triggerRef class="inline-flex" (click)="toggle()">
            <ng-content />
        </span>

        @if (open()) {
            <div
                #panelRef
                role="dialog"
                class="fixed z-50 w-72 rounded-pi-lg border border-pi-border-strong bg-pi-surface p-3.5 shadow-xl"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
            >
                @if (title()) {
                    <div class="mb-1.5 text-sm font-semibold text-pi-text">{{ title() }}</div>
                }
                <div class="text-[13px] leading-relaxed text-pi-text-secondary">
                    @if (content()) {
                        {{ content() }}
                    } @else {
                        <ng-content select="[piPopoverContent]" />
                    }
                </div>
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-block',
    },
})
export class PiPopover {
    private readonly _overlay = inject(PiOverlayService);

    readonly title = input<string>('');
    readonly content = input<string>('');
    readonly placement = input<PI_OVERLAY_PLACEMENT>('bottom');
    readonly open = model<boolean>(false);

    protected readonly coords = signal({ top: -9999, left: -9999 });
    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    constructor() {
        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, this.placement(), 8);
            this.coords.set({ top: pos.top, left: pos.left });

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onDismiss: () => this.open.set(false),
            });
            onCleanup(unbind);
        });
    }

    protected toggle(): void {
        this.open.update((v) => !v);
    }
}
