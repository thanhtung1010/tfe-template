import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    TemplateRef,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from 'pi/internal/overlay';

@Component({
    selector: 'pi-popover',
    imports: [ButtonComponent, IconComponent, NgTemplateOutlet],
    template: `
        <span #triggerRef class="inline-flex" (click)="toggle()">
            <ng-content />
        </span>

        @if (open()) {
            <div
                #panelRef
                role="dialog"
                class="fixed z-50 w-72 rounded-pi-lg border border-pi-border-strong bg-pi-surface p-3.5 shadow-xl"
                [animate.enter]="enterClass()"
                [animate.leave]="leaveClass()"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
                [style.transform-origin]="coords().transformOrigin"
            >
                @if (confirm()) {
                    <div class="mb-1.5 flex items-start gap-2.5">
                        <pi-icon name="circle-alert" [size]="16" [class]="confirmIconClasses()" />
                        <div class="text-sm font-semibold text-pi-text">{{ resolvedConfirmTitle() }}</div>
                    </div>
                } @else if (title()) {
                    <div class="mb-1.5 text-sm font-semibold text-pi-text">{{ title() }}</div>
                }

                @if (content()) {
                    <div class="text-[13px] leading-relaxed text-pi-text-secondary">{{ content() }}</div>
                } @else {
                    <div class="text-[13px] leading-relaxed text-pi-text-secondary empty:hidden"><ng-content select="[piPopoverContent]" /></div>
                }

                @if (confirm()) {
                    <div class="mt-3 flex items-center justify-end gap-2 border-t border-pi-border pt-2.5">
                        <button pi-button variant="default" size="sm" type="button" (click)="onCancel()">
                            {{ cancelText() }}
                        </button>
                        <button
                            pi-button
                            variant="primary"
                            [danger]="danger()"
                            size="sm"
                            type="button"
                            (click)="onConfirm()"
                        >
                            {{ okText() }}
                        </button>
                    </div>
                } @else {
                    <div class="mt-3 flex items-center justify-end gap-2 border-t border-pi-border pt-2.5 empty:hidden">@if (actionsTemplate()) {<ng-container [ngTemplateOutlet]="actionsTemplate()!" />}<ng-content select="[piPopoverActions]" /></div>
                }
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
    readonly actionsTemplate = input<TemplateRef<unknown> | null>(null);
    readonly confirm = input(false, { transform: booleanAttribute });
    readonly okText = input<string>('Confirm');
    readonly cancelText = input<string>('Cancel');
    readonly danger = input(false, { transform: booleanAttribute });
    readonly open = model<boolean>(false);

    readonly confirmed = output<void>();
    readonly cancelled = output<void>();

    protected readonly coords = signal<{
        top: number;
        left: number;
        transformOrigin: string;
        axis: 'x' | 'y' | null;
    }>({
        top: -9999,
        left: -9999,
        transformOrigin: 'top center',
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
    protected readonly resolvedConfirmTitle = computed(() => this.title() || 'Are you sure?');
    protected readonly confirmIconClasses = computed(() =>
        this.danger() ? 'mt-0.5 shrink-0 text-pi-error' : 'mt-0.5 shrink-0 text-pi-warning'
    );
    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    constructor() {
        effect((onCleanup) => {
            if (!this.open()) return;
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

    protected onCancel(): void {
        this.open.set(false);
        this.cancelled.emit();
    }

    protected onConfirm(): void {
        this.open.set(false);
        this.confirmed.emit();
    }
}
