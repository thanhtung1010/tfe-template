import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    computed,
    inject,
    input,
    model,
    output,
} from '@angular/core';
import { IPiAnchorFlatItem, IPiAnchorItem } from './anchor.types';

@Component({
    selector: 'pi-anchor',
    templateUrl: './anchor.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiAnchor {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);

    readonly items = input<readonly IPiAnchorItem[]>([]);
    readonly activeKey = model<string>('');
    readonly offsetTop = input<number>(80);

    readonly itemClick = output<IPiAnchorItem>();

    protected readonly resolvedActiveKey = computed(() => {
        const cur = this.activeKey();
        if (cur) return cur;
        return this.items()[0]?.key ?? '';
    });

    protected readonly flatItems = computed<readonly IPiAnchorFlatItem[]>(() => {
        const active = this.resolvedActiveKey();
        const result: IPiAnchorFlatItem[] = [];

        const walk = (list: readonly IPiAnchorItem[], depth: number): void => {
            for (const item of list) {
                const isActive = item.key === active;
                const indentCls = depth > 0 ? 'pl-3 text-xs' : 'text-[13px]';
                const linkClasses = isActive
                    ? `font-semibold text-pi-primary ${indentCls}`
                    : `font-medium text-pi-text-secondary hover:text-pi-text ${indentCls}`;
                const railClasses = isActive ? 'bg-pi-primary' : 'bg-pi-border';

                result.push({
                    key: item.key,
                    title: item.title,
                    href: item.href,
                    depth,
                    active: isActive,
                    linkClasses,
                    railClasses,
                });

                if (item.children?.length) {
                    walk(item.children, depth + 1);
                }
            }
        };

        walk(this.items(), 0);
        return result;
    });

    protected onSelect(event: Event, item: IPiAnchorFlatItem): void {
        event.preventDefault();
        this.activeKey.set(item.key);
        this.itemClick.emit({ key: item.key, title: item.title, href: item.href });

        if (!isPlatformBrowser(this._platformId)) return;
        const targetId = item.href.startsWith('#') ? item.href.slice(1) : item.href;
        const el = this._document.getElementById(targetId);
        if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - this.offsetTop();
            window.scrollTo({ top, behavior: 'smooth' });
        }
    }
}
