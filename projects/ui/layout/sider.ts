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
import { SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import { PI_LAYOUT_BREAKPOINT_WIDTHS, PI_LAYOUT_SIDER_BREAKPOINT } from './layout.types';

const PI_ICON_CHEVRON_LEFT =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';

const PI_ICON_CHEVRON_RIGHT =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';

@Component({
    selector: 'pi-sider',
    imports: [SvgLoaderComponent],
    templateUrl: './sider.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'flex shrink-0 flex-col overflow-hidden border-e border-pi-border bg-pi-surface text-pi-text transition-[width] duration-200',
        '[style.width]': 'resolvedWidth()',
    },
})
export class SiderComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _svgService = inject(SvgLoaderService);

    readonly width = input<number | string>(240);
    readonly collapsedWidth = input<number | string>(64);
    readonly collapsed = model<boolean>(false);
    readonly collapsible = input(false, { transform: booleanAttribute });
    readonly reverseArrow = input(false, { transform: booleanAttribute });
    readonly breakpoint = input<PI_LAYOUT_SIDER_BREAKPOINT | undefined>(undefined);

    readonly breakpointChange = output<boolean>();

    constructor() {
        this._svgService.registerIcons({
            'pi-chevron-left': PI_ICON_CHEVRON_LEFT,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
        });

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
        return pointRight ? 'pi-chevron-right' : 'pi-chevron-left';
    });

    protected readonly toggleLabel = computed(() =>
        this.collapsed() ? 'Expand sidebar' : 'Collapse sidebar'
    );

    protected readonly ariaExpanded = computed(() => (this.collapsed() ? 'false' : 'true'));

    protected onToggleCollapse(): void {
        this.collapsed.update((current) => !current);
    }
}
