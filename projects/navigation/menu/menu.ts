import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { IPiMenuItem, PI_MENU_MODE } from './menu.types';

@Component({
    selector: 'pi-menu',
    imports: [IconComponent],
    templateUrl: './menu.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-menu-host',
    },
})
export class PiMenu {

    readonly items = input<readonly IPiMenuItem[]>([]);
    readonly mode = input<PI_MENU_MODE>('vertical');
    readonly collapsed = input(false, { transform: booleanAttribute });
    readonly selectedKey = model<string>('');
    readonly ariaLabel = input<string>('Menu');

    readonly itemSelect = output<IPiMenuItem>();

    protected readonly expandedKeys = signal<readonly string[]>([]);

    protected readonly isHorizontal = computed(() => this.mode() === 'horizontal');

    protected readonly itemInnerClasses = computed(() =>
        this.isHorizontal() ? 'pi-menu-item-inner pi-menu-item-inner--horizontal' : 'pi-menu-item-inner'
    );

    protected readonly labelClasses = computed(() => {
        if (this.isHorizontal()) {
            return 'pi-menu-label pi-menu-label--horizontal';
        }
        return this.collapsed()
            ? 'pi-menu-label pi-menu-label--collapsed'
            : 'pi-menu-label';
    });

    protected readonly navClasses = computed(() => {
        if (this.isHorizontal()) {
            return 'pi-menu pi-menu--horizontal';
        }
        return this.collapsed() ? 'pi-menu pi-menu--collapsed' : 'pi-menu';
    });

    protected readonly renderedItems = computed(() => {
        const active = this.selectedKey();
        const expanded = this.expandedKeys();

        return this.items().map((item) => {
            const hasChildren = Boolean(item.children?.length);
            const isExpanded = expanded.includes(item.key);
            const isActive = item.key === active;

            const btnClasses = ['pi-menu-item'];
            if (item.disabled) {
                btnClasses.push('pi-menu-item--disabled');
            } else if (isActive) {
                btnClasses.push('pi-menu-item--active');
            }

            const children = (item.children ?? []).map((child) => {
                const childActive = child.key === active;
                const childClasses = ['pi-menu-subitem'];
                if (child.disabled) {
                    childClasses.push('pi-menu-subitem--disabled');
                } else if (childActive) {
                    childClasses.push('pi-menu-subitem--active');
                }
                return { ...child, classes: childClasses.join(' ') };
            });

            return {
                ...item,
                hasChildren,
                isExpanded,
                isActive,
                btnClasses: btnClasses.join(' '),
                chevron: isExpanded ? 'chevron-down' : 'chevron-right',
                children,
            };
        });
    });

    protected onItemClick(item: IPiMenuItem & { hasChildren?: boolean }): void {
        if (item.disabled) return;
        if (item.hasChildren && !this.isHorizontal() && !this.collapsed()) {
            const cur = this.expandedKeys();
            this.expandedKeys.set(
                cur.includes(item.key) ? cur.filter((k) => k !== item.key) : [...cur, item.key]
            );
            return;
        }
        this.selectedKey.set(item.key);
        this.itemSelect.emit(item);
    }

    protected onChildClick(child: IPiMenuItem): void {
        if (child.disabled) return;
        this.selectedKey.set(child.key);
        this.itemSelect.emit(child);
    }
}
