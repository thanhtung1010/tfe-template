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
import {
    PI_ICON_CHEVRON_DOWN,
    PI_ICON_CHEVRON_RIGHT,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { IPiMenuItem, PI_MENU_MODE } from './menu.types';

@Component({
    selector: 'pi-menu',
    imports: [SvgLoaderComponent],
    templateUrl: './menu.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiMenu {
    private readonly _svgService = inject(SvgLoaderService);

    readonly items = input<readonly IPiMenuItem[]>([]);
    readonly mode = input<PI_MENU_MODE>('vertical');
    readonly collapsed = input(false, { transform: booleanAttribute });
    readonly selectedKey = model<string>('');

    readonly itemSelect = output<IPiMenuItem>();

    protected readonly expandedKeys = signal<readonly string[]>([]);

    constructor() {
        this._svgService.registerIcons({
            'pi-chevron-down': PI_ICON_CHEVRON_DOWN,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
        });
    }

    protected readonly isHorizontal = computed(() => this.mode() === 'horizontal');

    protected readonly navClasses = computed(() => {
        if (this.isHorizontal()) {
            return 'flex w-full items-center gap-1.5 rounded-pi-lg border border-pi-border bg-pi-bg-subtle px-3 py-1.5 overflow-x-auto';
        }
        return this.collapsed()
            ? 'flex w-14 flex-col items-center gap-1.5 rounded-pi-xl border border-pi-border bg-pi-bg-subtle p-2'
            : 'flex w-60 flex-col gap-1 rounded-pi-xl border border-pi-border bg-pi-bg-subtle p-2.5';
    });

    protected readonly renderedItems = computed(() => {
        const active = this.selectedKey();
        const expanded = this.expandedKeys();
        const isCollapsed = this.collapsed();
        const horiz = this.isHorizontal();

        return this.items().map((item) => {
            const hasChildren = Boolean(item.children?.length);
            const isExpanded = expanded.includes(item.key);
            const isActive = item.key === active;

            let btnClasses =
                'flex items-center rounded-pi-md text-[13px] font-medium transition-colors duration-150 ';

            if (horiz) {
                btnClasses += 'h-9 shrink-0 gap-2 px-3 ';
            } else if (isCollapsed) {
                btnClasses += 'h-9 w-9 justify-center ';
            } else {
                btnClasses += 'h-9 w-full justify-between px-2.5 ';
            }

            if (item.disabled) {
                btnClasses += 'cursor-not-allowed text-pi-text-disabled ';
            } else if (isActive) {
                btnClasses += 'cursor-pointer bg-pi-bg-selected text-pi-primary font-semibold ';
            } else {
                btnClasses += 'cursor-pointer text-pi-text-secondary hover:bg-pi-surface-hover hover:text-pi-text ';
            }

            const children = (item.children ?? []).map((child) => {
                const childActive = child.key === active;
                const childClasses = child.disabled
                    ? 'flex h-8 w-full cursor-not-allowed items-center rounded-pi-sm px-2.5 text-[13px] text-pi-text-disabled'
                    : childActive
                    ? 'flex h-8 w-full cursor-pointer items-center rounded-pi-sm bg-pi-bg-selected px-2.5 text-[13px] font-semibold text-pi-primary'
                    : 'flex h-8 w-full cursor-pointer items-center rounded-pi-sm px-2.5 text-[13px] text-pi-text-secondary hover:bg-pi-surface-hover hover:text-pi-text';
                return { ...child, classes: childClasses };
            });

            return {
                ...item,
                hasChildren,
                isExpanded,
                isActive,
                btnClasses,
                chevron: isExpanded ? 'pi-chevron-down' : 'pi-chevron-right',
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
