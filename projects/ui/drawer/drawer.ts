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
import { PI_ICON_CLOSE, SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';

@Directive({ selector: '[piDrawerFooter]' })
export class PiDrawerFooterDirective {}

@Component({
    selector: 'pi-drawer',
    imports: [SvgLoaderComponent],
    templateUrl: './drawer.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'contents',
    },
})
export class PiDrawer {
    private readonly _overlay = inject(PiOverlayService);
    private readonly _svgService = inject(SvgLoaderService);

    readonly open = model<boolean>(false);
    readonly title = input<string>('');
    readonly placement = input<'left' | 'right'>('right');
    readonly width = input<string>('400px');
    readonly closable = input(true, { transform: booleanAttribute });
    readonly maskClosable = input(true, { transform: booleanAttribute });

    readonly closed = output<void>();

    protected readonly footerSlot = contentChild(PiDrawerFooterDirective);
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly hasFooter = computed(() => Boolean(this.footerSlot()));

    protected readonly backdropClasses = computed(() =>
        this.placement() === 'left'
            ? 'fixed inset-0 z-50 flex justify-start bg-black/50 backdrop-blur-[1px]'
            : 'fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]'
    );

    protected readonly panelClasses = computed(() => {
        const borderSide = this.placement() === 'left' ? 'border-r' : 'border-l';
        return `flex h-full w-full flex-col bg-pi-surface ${borderSide} border-pi-border-strong shadow-2xl`;
    });

    constructor() {
        this._svgService.registerIcons({ 'pi-close': PI_ICON_CLOSE });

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
        this.closed.emit();
    }
}
