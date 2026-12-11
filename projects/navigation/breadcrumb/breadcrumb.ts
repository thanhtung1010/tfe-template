import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
    output,
    signal,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { BreadcrumbItemComponent } from './breadcrumb-item';
import { IBreadcrumbItem, PI_BREADCRUMB_SEPARATOR } from './breadcrumb.types';

interface IRenderedBreadcrumbEntry {
    readonly kind: 'item' | 'ellipsis';
    readonly item?: IBreadcrumbItem;
    readonly active?: boolean;
    readonly key: string;
}

@Component({
    selector: 'pi-breadcrumb',
    imports: [BreadcrumbItemComponent, IconComponent],
    templateUrl: './breadcrumb.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-breadcrumb-host',
    },
})
export class BreadcrumbComponent {

    readonly items = input<ReadonlyArray<IBreadcrumbItem>>([]);
    readonly separator = input<PI_BREADCRUMB_SEPARATOR>('/');
    readonly maxItems = input<number | undefined>(undefined);
    readonly ariaLabel = input<string>('Breadcrumb');
    readonly expandAriaLabel = input<string>('Show collapsed breadcrumb items');

    readonly itemClick = output<IBreadcrumbItem>();

    protected readonly expanded = signal(false);

    protected readonly isChevronSeparator = computed(() => {
        const sep = this.separator();
        return sep === 'chevron' || sep === 'chevron-right';
    });

    protected readonly hasItems = computed(() => this.items().length > 0);

    protected readonly renderedEntries = computed<ReadonlyArray<IRenderedBreadcrumbEntry>>(() => {
        const list = this.items();
        if (list.length === 0) return [];

        const max = this.maxItems();
        const shouldCollapse = !this.expanded() && max !== undefined && max >= 2 && list.length > max;

        if (!shouldCollapse) {
            return list.map((item, idx) => ({
                kind: 'item',
                item,
                active: idx === list.length - 1,
                key: `${idx}-${item.label}`,
            }));
        }

        const tailCount = Math.max(1, max - 1);
        const head = list[0];
        const tail = list.slice(list.length - tailCount);

        return [
            { kind: 'item', item: head, active: false, key: `0-${head.label}` },
            { kind: 'ellipsis', key: 'ellipsis' },
            ...tail.map((item, idx) => ({
                kind: 'item' as const,
                item,
                active: idx === tail.length - 1,
                key: `${list.length - tailCount + idx}-${item.label}`,
            })),
        ];
    });

    protected onItemClick(item: IBreadcrumbItem): void {
        if (!item.disabled) {
            this.itemClick.emit(item);
        }
    }

    protected onExpandEllipsis(): void {
        this.expanded.set(true);
    }
}

export { BreadcrumbComponent as PiBreadcrumb };
