import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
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
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from 'pi/internal/overlay';
import { PI_ICON_WARNING_CIRCLE, SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';

@Component({
    selector: 'pi-popconfirm',
    imports: [SvgLoaderComponent],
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
                <div class="flex items-start gap-2.5">
                    <pi-svg-loader name="pi-warning-circle" [size]="16" class="mt-0.5 shrink-0 text-pi-warning" />
                    <span class="text-[13px] font-semibold text-pi-text">{{ title() }}</span>
                </div>
                <div class="mt-3 flex justify-end gap-2">
                    <button
                        type="button"
                        class="inline-flex h-8 cursor-pointer items-center justify-center rounded-pi-md border border-pi-border-strong bg-pi-surface px-3 text-xs font-semibold text-pi-text hover:bg-pi-surface-hover"
                        (click)="onCancel()"
                    >
                        {{ cancelText() }}
                    </button>
                    <button
                        type="button"
                        [class]="confirmBtnClasses()"
                        (click)="onConfirm()"
                    >
                        {{ confirmText() }}
                    </button>
                </div>
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-block',
    },
})
export class PiPopconfirm {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _svgService = inject(SvgLoaderService);

    readonly title = input<string>('Are you sure?');
    readonly confirmText = input<string>('Confirm');
    readonly cancelText = input<string>('Cancel');
    readonly danger = input(false, { transform: booleanAttribute });
    readonly placement = input<PI_OVERLAY_PLACEMENT>('top');
    readonly open = model<boolean>(false);

    readonly confirmed = output<void>();
    readonly cancelled = output<void>();

    protected readonly coords = signal({ top: -9999, left: -9999 });
    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly confirmBtnClasses = computed(() => {
        const base =
            'inline-flex h-8 cursor-pointer items-center justify-center rounded-pi-md px-3 text-xs font-semibold text-pi-primary-fg';
        return this.danger()
            ? `${base} bg-pi-error hover:bg-pi-error-hover`
            : `${base} bg-pi-primary hover:bg-pi-primary-hover`;
    });

    constructor() {
        this._svgService.registerIcons({ 'pi-warning-circle': PI_ICON_WARNING_CIRCLE });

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

    protected onCancel(): void {
        this.open.set(false);
        this.cancelled.emit();
    }

    protected onConfirm(): void {
        this.open.set(false);
        this.confirmed.emit();
    }
}
