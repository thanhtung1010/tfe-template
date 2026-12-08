import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    viewChild,
} from '@angular/core';
import { PiOverlayService } from 'pi/internal/overlay';
import {
    PI_ICON_CLOSE,
    PI_ICON_WARNING_CIRCLE,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';

@Directive({ selector: '[piModalFooter]' })
export class PiModalFooterDirective {}

@Component({
    selector: 'pi-modal',
    imports: [SvgLoaderComponent],
    templateUrl: './modal.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'contents',
    },
})
export class PiModal {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _svgService = inject(SvgLoaderService);

    readonly open = model<boolean>(false);
    readonly title = input<string>('');
    readonly width = input<string>('480px');
    readonly centered = input(true, { transform: booleanAttribute });
    readonly closable = input(true, { transform: booleanAttribute });
    readonly maskClosable = input(true, { transform: booleanAttribute });
    readonly danger = input(false, { transform: booleanAttribute });
    readonly showFooter = input(true, { transform: booleanAttribute });
    readonly confirmText = input<string>('Confirm');
    readonly cancelText = input<string>('Cancel');
    readonly hint = input<string>('');

    readonly confirmed = output<void>();
    readonly cancelled = output<void>();

    protected readonly customFooter = contentChild(PiModalFooterDirective);
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly hasCustomFooter = computed(() => Boolean(this.customFooter()));

    protected readonly backdropClasses = computed(() =>
        this.centered()
            ? 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]'
            : 'fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-[1px]'
    );

    protected readonly confirmBtnClasses = computed(() => {
        const base =
            'inline-flex h-9 items-center justify-center rounded-pi-md px-3.5 text-[13px] font-semibold text-pi-primary-fg transition-colors duration-150 cursor-pointer';
        return this.danger()
            ? `${base} bg-pi-error hover:bg-pi-error-hover`
            : `${base} bg-pi-primary hover:bg-pi-primary-hover`;
    });

    constructor() {
        this._svgService.registerIcons({
            'pi-close': PI_ICON_CLOSE,
            'pi-warning-circle': PI_ICON_WARNING_CIRCLE,
        });

        effect((onCleanup) => {
            if (!this.open()) return;
            const unlock = this._overlay.lockScroll();
            const panelEl = this.panelRef()?.nativeElement;
            const unbind = panelEl
                ? this._overlay.bindDismiss({
                      panelEl,
                      closeOnOutsideClick: this.maskClosable(),
                      closeOnEscape: true,
                      onDismiss: () => this.close(),
                  })
                : () => undefined;

            onCleanup(() => {
                unbind();
                unlock();
            });
        });
    }

    protected close(): void {
        this.open.set(false);
        this.cancelled.emit();
    }

    protected onConfirm(): void {
        this.confirmed.emit();
    }
}
