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
import { ButtonComponent } from '@pi/base/button';
import { IconComponent } from '@pi/base/icon';
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from '@pi/base/internal/overlay';

@Component({
    selector: 'pi-popover',
    imports: [ButtonComponent, IconComponent, NgTemplateOutlet],
    template: `
        <span #triggerRef class="pi-popover-trigger" (click)="toggle()">
            <ng-content />
        </span>

        @if (open()) {
            <div
                #panelRef
                role="dialog"
                class="pi-popover"
                [animate.enter]="enterClass()"
                [animate.leave]="leaveClass()"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
                [style.transform-origin]="coords().transformOrigin"
            >
                @if (confirm()) {
                    <div class="pi-popover-confirm-header">
                        <pi-icon name="circle-alert" [size]="16" [class]="confirmIconClasses()" />
                        <div class="pi-popover-title">{{ resolvedConfirmTitle() }}</div>
                    </div>
                } @else if (title()) {
                    <div class="pi-popover-title pi-popover-title--standalone">{{ title() }}</div>
                }

                @if (content()) {
                    <div class="pi-popover-content">{{ content() }}</div>
                } @else {
                    <div class="pi-popover-content pi-popover-content--slot"><ng-content select="[piPopoverContent]" /></div>
                }

                @if (confirm()) {
                    <div class="pi-popover-actions">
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
                    <div class="pi-popover-actions pi-popover-actions--slot">@if (actionsTemplate()) {<ng-container [ngTemplateOutlet]="actionsTemplate()!" />}<ng-content select="[piPopoverActions]" /></div>
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-popover-host',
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
    readonly defaultConfirmTitle = input<string>('Are you sure?');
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
    protected readonly resolvedConfirmTitle = computed(() => this.title() || this.defaultConfirmTitle());
    protected readonly confirmIconClasses = computed(() =>
        this.danger()
            ? 'pi-popover-confirm-icon pi-popover-confirm-icon--danger'
            : 'pi-popover-confirm-icon'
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
