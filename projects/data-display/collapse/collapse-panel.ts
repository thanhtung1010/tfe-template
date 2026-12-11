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
import { IconComponent } from '@pi/base/icon';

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
        class: 'pi-collapse-panel-host',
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

    protected readonly panelClasses = computed(() => {
        const classes = ['pi-collapse-panel'];
        if (this.isGhost()) classes.push('pi-collapse-panel--ghost');
        if (this.disabled()) classes.push('pi-collapse-panel--disabled');
        if (this.isOpen()) classes.push('pi-collapse-panel--open');
        if (this.isAnimated()) classes.push('pi-collapse-panel--animated');
        return classes.join(' ');
    });

    protected readonly headerClasses = computed(() => 'pi-collapse-header');

    protected readonly triggerClasses = computed(() => 'pi-collapse-trigger');

    protected readonly chevronClasses = computed(() => 'pi-collapse-chevron');

    protected readonly bodyContainerClasses = computed(() => 'pi-collapse-body-grid');

    protected readonly bodyContentClasses = computed(() => 'pi-collapse-body-content');

    protected onToggle(): void {
        if (this.disabled()) return;
        this._parent?.togglePanel(this.key());
    }
}
