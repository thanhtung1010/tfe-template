import {
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    input,
    model,
} from '@angular/core';
import { SvgLoaderComponent } from 'pi/svg-loader';
import { PI_TABS_PARENT, PiTabPane } from './tab-pane';
import { PI_TABS_ORIENTATION, PI_TABS_SIZE, PI_TABS_TYPE } from './tabs.types';

const TAB_SIZE_CLASSES: Record<PI_TABS_SIZE, string> = {
    sm: 'h-8 px-2.5 text-xs',
    md: 'h-9 px-3.5 text-[13px]',
    lg: 'h-10 px-4 text-sm',
};

@Component({
    selector: 'pi-tabs',
    imports: [SvgLoaderComponent],
    templateUrl: './tabs.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_TABS_PARENT,
            useExisting: PiTabs,
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class PiTabs {
    readonly activeKey = model<string>('');
    readonly type = input<PI_TABS_TYPE>('line');
    readonly orientation = input<PI_TABS_ORIENTATION>('horizontal');
    readonly size = input<PI_TABS_SIZE>('md');

    protected readonly panes = contentChildren(PiTabPane);

    readonly resolvedActiveKey = computed(() => {
        const current = this.activeKey();
        const all = this.panes();
        if (current && all.some((p) => p.key() === current)) {
            return current;
        }
        return all.find((p) => !p.disabled())?.key() ?? all[0]?.key() ?? '';
    });

    protected readonly isVertical = computed(() => this.orientation() === 'vertical');
    protected readonly isCard = computed(() => this.type() === 'card');

    protected readonly rootClasses = computed(() =>
        this.isVertical() ? 'flex flex-col gap-4 sm:flex-row sm:items-start' : 'flex flex-col gap-4'
    );

    protected readonly tabListClasses = computed(() => {
        if (this.isVertical()) {
            return 'flex shrink-0 flex-col gap-1 sm:w-52';
        }
        if (this.isCard()) {
            return 'inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-pi-lg border border-pi-border bg-pi-bg-subtle p-1';
        }
        return 'flex w-full items-center gap-5 border-b border-pi-border overflow-x-auto';
    });

    protected readonly tabItems = computed(() => {
        const active = this.resolvedActiveKey();
        const vertical = this.isVertical();
        const card = this.isCard();
        const sizeCls = TAB_SIZE_CLASSES[this.size()];

        return this.panes().map((pane) => {
            const key = pane.key();
            const disabled = pane.disabled();
            const selected = key === active;

            let classes = `relative inline-flex shrink-0 items-center gap-2 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pi-primary/30 ${sizeCls} `;

            if (disabled) {
                classes += 'cursor-not-allowed text-pi-text-disabled ';
            } else if (vertical) {
                classes += selected
                    ? 'w-full justify-start rounded-pi-md bg-pi-bg-selected text-pi-primary font-semibold '
                    : 'w-full justify-start rounded-pi-md text-pi-text-secondary hover:bg-pi-surface-hover hover:text-pi-text ';
            } else if (card) {
                classes += selected
                    ? 'rounded-pi-sm bg-pi-surface text-pi-text font-semibold border border-pi-border shadow-xs '
                    : 'rounded-pi-sm text-pi-text-secondary hover:text-pi-text ';
            } else {
                classes += selected
                    ? 'text-pi-primary font-semibold border-b-2 border-pi-primary -mb-px '
                    : 'text-pi-text-secondary hover:text-pi-text border-b-2 border-transparent -mb-px ';
            }

            return {
                key,
                label: pane.label(),
                icon: pane.icon(),
                badge: pane.badge(),
                disabled,
                selected,
                classes,
            };
        });
    });

    protected selectTab(key: string, disabled: boolean): void {
        if (disabled) return;
        this.activeKey.set(key);
    }
}
