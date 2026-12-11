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
import { PI_OVERLAY_PLACEMENT, PiOverlayService } from '@pi/base/internal/overlay';
import { IconComponent } from '@pi/base/icon';
import { IPiDropdownItem } from './dropdown.types';

@Component({
    selector: 'pi-dropdown',
    imports: [IconComponent],
    template: `
        <span #triggerRef class="pi-dropdown-trigger" (click)="toggle()">
            <ng-content />
        </span>

        @if (open()) {
            <div
                #panelRef
                role="menu"
                class="pi-dropdown-panel"
                [animate.enter]="enterClass()"
                [animate.leave]="leaveClass()"
                [style.top.px]="coords().top"
                [style.left.px]="coords().left"
                [style.transform-origin]="coords().transformOrigin"
            >
                @for (item of renderedItems(); track item.key) {
                    @if (item.dividerBefore) {
                        <div class="pi-dropdown-divider"></div>
                    }
                    <button
                        type="button"
                        role="menuitem"
                        [disabled]="item.disabled"
                        [class]="item.classes"
                        (click)="onSelect(item)"
                    >
                        <span class="pi-dropdown-item-main">
                            @if (item.icon) {
                                <pi-icon [name]="item.icon" [size]="14" class="pi-dropdown-item-icon" />
                            }
                            <span class="pi-dropdown-item-label">{{ item.label }}</span>
                        </span>
                        @if (item.shortcut) {
                            <span class="pi-dropdown-item-shortcut">{{ item.shortcut }}</span>
                        }
                    </button>
                }
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-dropdown',
    },
})
export class PiDropdown {
    private readonly _overlay = inject(PiOverlayService);

    readonly items = input<readonly IPiDropdownItem[]>([]);
    readonly placement = input<PI_OVERLAY_PLACEMENT>('bottom-start');
    readonly open = model<boolean>(false);

    readonly itemSelect = output<IPiDropdownItem>();

    protected readonly coords = signal<{
        top: number;
        left: number;
        transformOrigin: string;
        axis: 'x' | 'y' | null;
    }>({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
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

    protected readonly renderedItems = computed(() =>
        this.items().map((item) => {
            const classes = ['pi-dropdown-item'];
            if (item.disabled) {
                classes.push('pi-dropdown-item--disabled');
            } else if (item.danger) {
                classes.push('pi-dropdown-item--danger');
            }
            return { ...item, classes: classes.join(' ') };
        })
    );

    constructor() {
        effect((onCleanup) => {
            if (!this.open()) return;
            const trigger = this.triggerRef()?.nativeElement;
            const panel = this.panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, this.placement(), 6);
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

    protected onSelect(item: IPiDropdownItem): void {
        if (item.disabled) return;
        this.open.set(false);
        this.itemSelect.emit(item);
    }
}
