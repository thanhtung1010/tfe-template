import {
    ChangeDetectionStrategy,
    Component,
    InjectionToken,
    Signal,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';
import {
    PI_ICON_CHEVRON_DOWN,
    PI_ICON_CHEVRON_RIGHT,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';

export interface IPiCollapseParent {
    readonly activeKeys: Signal<readonly string[]>;
    readonly ghost: Signal<boolean>;
    togglePanel(key: string): void;
}

export const PI_COLLAPSE_PARENT = new InjectionToken<IPiCollapseParent>('PI_COLLAPSE_PARENT');

@Component({
    selector: 'pi-collapse-panel',
    imports: [SvgLoaderComponent],
    templateUrl: './collapse-panel.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiCollapsePanel {
    private readonly _parent = inject(PI_COLLAPSE_PARENT, { optional: true });
    private readonly _svgService = inject(SvgLoaderService);

    readonly key = input.required<string>();
    readonly header = input.required<string>();
    readonly extra = input<string | undefined>(undefined);
    readonly disabled = input(false, { transform: booleanAttribute });

    constructor() {
        this._svgService.registerIcons({
            'pi-chevron-down': PI_ICON_CHEVRON_DOWN,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
        });
    }

    protected readonly isOpen = computed(() =>
        Boolean(this._parent?.activeKeys().includes(this.key()))
    );

    protected readonly isGhost = computed(() => Boolean(this._parent?.ghost()));

    protected readonly panelClasses = computed(() =>
        this.isGhost()
            ? 'border-b border-pi-border last:border-b-0'
            : 'border-b border-pi-border last:border-b-0 bg-pi-surface'
    );

    protected readonly headerClasses = computed(() => {
        const base =
            'flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pi-primary/30';
        if (this.disabled()) {
            return `${base} cursor-not-allowed bg-pi-bg-disabled text-pi-text-disabled`;
        }
        if (this.isGhost()) {
            return `${base} cursor-pointer px-1 text-pi-text hover:text-pi-primary`;
        }
        return `${base} cursor-pointer bg-pi-bg-subtle/60 text-pi-text hover:bg-pi-bg-subtle`;
    });

    protected readonly chevronIcon = computed(() =>
        this.isOpen() ? 'pi-chevron-down' : 'pi-chevron-right'
    );

    protected onToggle(): void {
        if (this.disabled()) return;
        this._parent?.togglePanel(this.key());
    }
}
