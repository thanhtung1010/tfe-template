import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    ElementRef,
    TemplateRef,
    booleanAttribute,
    computed,
    contentChild,
    effect,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { ButtonComponent } from '@pi/base/button';
import { PiOverlayService } from '@pi/base/internal/overlay';
import { IconComponent } from '@pi/base/icon';

@Directive({ selector: '[piModalHeader]' })
export class PiModalHeaderDirective {}

@Directive({ selector: '[piModalFooter]' })
export class PiModalFooterDirective {}

@Component({
    selector: 'pi-modal',
    imports: [ButtonComponent, IconComponent, NgTemplateOutlet],
    templateUrl: './modal.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-modal-host',
    },
})
export class PiModal {
    private readonly _overlay = inject(PiOverlayService);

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
    readonly defaultAriaLabel = input<string>('Dialog');
    readonly closeAriaLabel = input<string>('Close modal');
    readonly hint = input<string>('');
    readonly headerTemplate = input<TemplateRef<unknown> | null>(null);
    readonly contentTemplate = input<TemplateRef<unknown> | null>(null);
    readonly footerTemplate = input<TemplateRef<unknown> | null>(null);

    readonly confirmed = output<void>();
    readonly cancelled = output<void>();

    protected readonly customHeader = contentChild(PiModalHeaderDirective);
    protected readonly customFooter = contentChild(PiModalFooterDirective);
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly transformOrigin = signal('center');

    protected readonly hasCustomHeader = computed(() => Boolean(this.customHeader()));
    protected readonly hasCustomFooter = computed(() => Boolean(this.customFooter()));

    protected readonly backdropClasses = computed(() =>
        this.centered() ? 'pi-modal-backdrop pi-modal-backdrop--centered' : 'pi-modal-backdrop'
    );

    constructor() {

        effect((onCleanup) => {
            if (!this.open()) return;
            const unlock = this._overlay.lockScroll();
            const panelEl = this.panelRef()?.nativeElement;
            if (panelEl) {
                this.transformOrigin.set(this._overlay.getClickOriginForElement(panelEl));
            }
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
