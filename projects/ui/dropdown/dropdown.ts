import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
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
import { SvgLoaderComponent } from 'pi/svg-loader';
import { IPiDropdownItem } from './dropdown.types';

@Component({
    selector: 'pi-dropdown',
    imports: [SvgLoaderComponent],
    template: `
        <span #triggerRef class="inline-flex" (click)="toggle()">
            <ng-content />
        </span>

        @if (open()) {
            <div
                #panelRef
                role="menu"
                class="fixed z-50 w-56 rounded-pi-lg border border-pi-border-strong bg-pi-surface p-1.5 shadow-xl"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
            >
                @for (item of renderedItems(); track item.key) {
                    @if (item.dividerBefore) {
                        <div class="my-1 h-px w-full bg-pi-border"></div>
                    }
                    <button
                        type="button"
                        role="menuitem"
                        [disabled]="item.disabled"
                        [class]="item.classes"
                        (click)="onSelect(item)"
                    >
                        <span class="flex min-w-0 items-center gap-2">
                            @if (item.icon) {
                                <pi-svg-loader [name]="item.icon" [size]="14" class="shrink-0" />
                            }
                            <span class="truncate">{{ item.label }}</span>
                        </span>
                        @if (item.shortcut) {
                            <span class="font-mono text-[11px] opacity-70">{{ item.shortcut }}</span>
                        }
                    </button>
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-block',
    },
})
export class PiDropdown {
    private readonly _overlay = inject(PiOverlayService);

    readonly items = input<readonly IPiDropdownItem[]>([]);
    readonly placement = input<PI_OVERLAY_PLACEMENT>('bottom-start');
    readonly open = model<boolean>(false);

    readonly itemSelect = output<IPiDropdownItem>();

    protected readonly coords = signal({ top: -9999, left: -9999 });
    protected readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');
    protected readonly panelRef = viewChild<ElementRef<HTMLElement>>('panelRef');

    protected readonly renderedItems = computed(() =>
        this.items().map((item) => {
            const base =
                'flex h-8 w-full items-center justify-between gap-2 rounded-pi-sm px-2.5 text-[13px] font-medium transition-colors ';
            let tone = 'cursor-pointer text-pi-text hover:bg-pi-surface-hover';
            if (item.disabled) {
                tone = 'cursor-not-allowed text-pi-text-disabled';
            } else if (item.danger) {
                tone = 'cursor-pointer text-pi-error hover:bg-pi-error-bg';
            }
            return { ...item, classes: base + tone };
        })
    );

    constructor() {
        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, this.placement(), 6);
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

    protected onSelect(item: IPiDropdownItem): void {
        if (item.disabled) return;
        this.open.set(false);
        this.itemSelect.emit(item);
    }
}
