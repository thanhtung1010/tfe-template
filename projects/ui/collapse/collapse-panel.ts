import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    InjectionToken,
    Signal,
    TemplateRef,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';
import { IconComponent } from 'pi/icon';

export interface IPiCollapseParent {
    readonly activeKeys: Signal<readonly string[]>;
    readonly ghost: Signal<boolean>;
    readonly animated: Signal<boolean>;
    togglePanel(key: string): void;
}

export const PI_COLLAPSE_PARENT = new InjectionToken<IPiCollapseParent>('PI_COLLAPSE_PARENT');

@Component({
    selector: 'pi-collapse-panel',
    imports: [IconComponent, NgTemplateOutlet],
    templateUrl: './collapse-panel.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiCollapsePanel {
    private readonly _parent = inject(PI_COLLAPSE_PARENT, { optional: true });

    readonly key = input.required<string>();
    readonly header = input.required<string>();
    readonly extra = input<string | undefined>(undefined);
    readonly icon = input<string | null>(null);
    readonly actionsTemplate = input<TemplateRef<unknown> | null>(null);
    readonly disabled = input(false, { transform: booleanAttribute });

    protected readonly isOpen = computed(() =>
        Boolean(this._parent?.activeKeys().includes(this.key()))
    );

    protected readonly isGhost = computed(() => Boolean(this._parent?.ghost()));

    protected readonly isAnimated = computed(() => this._parent?.animated() ?? true);

    protected readonly panelClasses = computed(() =>
        this.isGhost()
            ? 'border-b border-pi-border last:border-b-0'
            : 'border-b border-pi-border last:border-b-0 bg-pi-surface'
    );

    protected readonly headerClasses = computed(() => {
        const base =
            'flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition-colors duration-150';
        if (this.disabled()) {
            return `${base} bg-pi-bg-disabled text-pi-text-disabled`;
        }
        if (this.isGhost()) {
            return `${base} px-1 text-pi-text`;
        }
        return `${base} bg-pi-bg-subtle/60 text-pi-text hover:bg-pi-bg-subtle`;
    });

    protected readonly triggerClasses = computed(() => {
        const base =
            'flex min-w-0 flex-1 items-center justify-between gap-3 rounded-pi-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pi-primary/30';
        if (this.disabled()) {
            return `${base} cursor-not-allowed`;
        }
        if (this.isGhost()) {
            return `${base} cursor-pointer hover:text-pi-primary`;
        }
        return `${base} cursor-pointer`;
    });

    protected readonly chevronClasses = computed(() => {
        const base = 'shrink-0 text-pi-text-muted';
        const transition = this.isAnimated()
            ? 'transition-transform duration-200 ease-out motion-reduce:transition-none'
            : 'transition-none';
        const rotation = this.isOpen() ? 'rotate-90' : 'rotate-0';
        return `${base} ${transition} ${rotation}`;
    });

    protected readonly bodyContainerClasses = computed(() => {
        const transition = this.isAnimated()
            ? 'transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none'
            : 'transition-none';
        const state = this.isOpen() ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0';
        return `grid ${transition} ${state}`;
    });

    protected readonly bodyContentClasses = computed(() => {
        const base = 'text-[13px] leading-relaxed text-pi-text-secondary';
        return this.isGhost()
            ? `${base} pb-3.5 pl-6 pr-1 pt-1`
            : `${base} border-t border-pi-border px-4 py-3.5`;
    });

    protected onToggle(): void {
        if (this.disabled()) return;
        this._parent?.togglePanel(this.key());
    }
}
