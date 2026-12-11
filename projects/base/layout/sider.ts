import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    output,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { PI_LAYOUT_BREAKPOINT_WIDTHS, PI_LAYOUT_SIDER_BREAKPOINT } from './layout.types';

@Component({
    selector: 'pi-sider',
    imports: [IconComponent],
    templateUrl: './sider.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-layout-sider',
        '[style.width]': 'resolvedWidth()',
        '[style.min-width]': 'resolvedWidth()',
        '[style.max-width]': 'resolvedWidth()',
        '[style.flex-basis]': 'resolvedWidth()',
    },
})
export class SiderComponent {
    private readonly _platformId = inject(PLATFORM_ID);

    readonly width = input<number | string>(240);
    readonly collapsedWidth = input<number | string>(64);
    readonly collapsed = model<boolean>(false);
    readonly collapsible = input(false, { transform: booleanAttribute });
    readonly reverseArrow = input(false, { transform: booleanAttribute });
    readonly breakpoint = input<PI_LAYOUT_SIDER_BREAKPOINT | undefined>(undefined);
    readonly expandAriaLabel = input<string>('Expand sidebar');
    readonly collapseAriaLabel = input<string>('Collapse sidebar');

    readonly breakpointChange = output<boolean>();

    constructor() {

        effect((onCleanup) => {
            const bp = this.breakpoint();
            if (!bp || !isPlatformBrowser(this._platformId) || typeof window.matchMedia !== 'function') {
                return;
            }

            const maxPx = PI_LAYOUT_BREAKPOINT_WIDTHS[bp] - 0.02;
            const mql = window.matchMedia(`(max-width: ${maxPx}px)`);

            const applyMatch = (matches: boolean) => {
                this.collapsed.set(matches);
                this.breakpointChange.emit(matches);
            };

            applyMatch(mql.matches);
            const onChange = (event: MediaQueryListEvent) => applyMatch(event.matches);
            mql.addEventListener('change', onChange);
            onCleanup(() => mql.removeEventListener('change', onChange));
        });
    }

    protected readonly resolvedWidth = computed(() => {
        const raw = this.collapsed() ? this.collapsedWidth() : this.width();
        return typeof raw === 'number' ? `${raw}px` : raw;
    });

    protected readonly toggleIconName = computed(() => {
        const pointRight = this.collapsed() !== this.reverseArrow();
        return pointRight ? 'chevron-right' : 'chevron-left';
    });

    protected readonly toggleLabel = computed(() =>
        this.collapsed() ? this.expandAriaLabel() : this.collapseAriaLabel()
    );

    protected readonly ariaExpanded = computed(() => (this.collapsed() ? 'false' : 'true'));

    protected onToggleCollapse(): void {
        this.collapsed.update((current) => !current);
    }
}
