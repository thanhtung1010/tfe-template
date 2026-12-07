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
    output,
    signal,
} from '@angular/core';
import {
    PI_ICON_ARROW_UP,
    PI_ICON_CLOSE,
    PI_ICON_PLUS,
    PI_ICON_SPARKLES,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import {
    PI_FLOAT_BUTTON_SHAPE,
    PI_FLOAT_BUTTON_SIZE,
    PI_FLOAT_BUTTON_TYPE,
} from './float-button.types';

let nextFloatTooltipSeq = 0;

const SIZE_CLASSES: Record<PI_FLOAT_BUTTON_SIZE, string> = {
    sm: 'size-9',
    md: 'size-10',
};

const TYPE_CLASSES: Record<PI_FLOAT_BUTTON_TYPE, string> = {
    primary:
        'bg-pi-primary border-pi-primary text-pi-primary-fg shadow-md hover:bg-pi-primary-hover hover:border-pi-primary-hover active:bg-pi-primary-active',
    default:
        'bg-pi-surface border-pi-border-strong text-pi-text shadow-sm hover:bg-pi-surface-hover hover:border-pi-border-hover hover:text-pi-highlight',
    sweet:
        'bg-pi-sweet border-pi-sweet-border text-pi-on-sweet shadow-sm hover:bg-pi-sweet-hover',
};

function transformBadge(value: unknown): number | boolean | undefined {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
}

function transformBackTop(value: unknown): boolean | number {
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (typeof value === 'string') {
        if (value === 'true') return true;
        if (value === 'false') return false;
        const parsed = Number(value);
        if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
    }
    return false;
}

@Component({
    selector: 'pi-float-button',
    imports: [SvgLoaderComponent],
    templateUrl: './float-button.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class FloatButtonComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _svgService = inject(SvgLoaderService);

    protected readonly tooltipId = `pi-float-tip-${++nextFloatTooltipSeq}`;

    readonly icon = input<string | undefined>(undefined);
    readonly type = input<PI_FLOAT_BUTTON_TYPE>('default');
    readonly shape = input<PI_FLOAT_BUTTON_SHAPE>('circle');
    readonly size = input<PI_FLOAT_BUTTON_SIZE>('md');
    readonly tooltip = input<string | undefined>(undefined);
    readonly tooltipAlwaysOpen = input(false, { transform: booleanAttribute });
    readonly ariaLabel = input<string | undefined>(undefined);
    readonly badge = input<number | boolean | undefined, unknown>(undefined, {
        transform: transformBadge,
    });
    readonly backTop = input<boolean | number, unknown>(false, {
        transform: transformBackTop,
    });
    readonly backTopTarget = input<HTMLElement | null>(null);
    readonly floating = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });

    readonly clicked = output<MouseEvent>();

    private readonly _scrollReached = signal(false);

    constructor() {
        this._svgService.registerIcons({
            'pi-sparkles': PI_ICON_SPARKLES,
            'pi-arrow-up': PI_ICON_ARROW_UP,
            'pi-plus': PI_ICON_PLUS,
            'pi-close': PI_ICON_CLOSE,
        });

        effect((onCleanup) => {
            const bt = this.backTop();
            if (bt === false || !isPlatformBrowser(this._platformId)) {
                this._scrollReached.set(false);
                return;
            }

            const threshold = typeof bt === 'number' ? bt : 400;
            const customTarget = this.backTopTarget();

            const checkScroll = () => {
                const top = customTarget ? customTarget.scrollTop : window.scrollY;
                this._scrollReached.set(top >= threshold);
            };

            checkScroll();

            const eventTarget: HTMLElement | Window = customTarget ?? window;
            eventTarget.addEventListener('scroll', checkScroll, { passive: true });
            onCleanup(() => eventTarget.removeEventListener('scroll', checkScroll));
        });
    }

    protected readonly isBackTop = computed(() => this.backTop() !== false);

    protected readonly isVisible = computed(() =>
        this.isBackTop() ? this._scrollReached() : true
    );

    protected readonly resolvedIcon = computed(() => {
        const custom = this.icon();
        if (custom) return custom;
        return this.isBackTop() ? 'pi-arrow-up' : 'pi-sparkles';
    });

    protected readonly iconSize = computed(() => (this.size() === 'sm' ? 16 : 18));

    protected readonly resolvedAriaLabel = computed(() => {
        const explicit = this.ariaLabel();
        if (explicit) return explicit;
        const tip = this.tooltip();
        if (tip) return tip;
        return this.isBackTop() ? 'Back to top' : 'Floating action';
    });

    protected readonly describedByAttr = computed(() => {
        const tip = this.tooltip();
        const explicit = this.ariaLabel();
        return tip && explicit && tip !== explicit ? this.tooltipId : null;
    });

    protected readonly badgeText = computed<string | null>(() => {
        const b = this.badge();
        if (typeof b === 'number' && b > 0) {
            return b > 99 ? '99+' : String(b);
        }
        return null;
    });

    protected readonly showBadgeDot = computed(() => this.badge() === true);

    protected readonly hostClasses = computed(() =>
        this.floating() ? 'fixed bottom-6 end-6 z-40 inline-flex' : 'inline-flex'
    );

    protected readonly tooltipClasses = computed(() => {
        const base =
            'pointer-events-none me-2.5 inline-flex h-7 items-center whitespace-nowrap rounded-pi-sm bg-pi-tooltip-bg px-2.5 text-[11.5px] font-medium text-pi-tooltip-fg shadow-sm transition-opacity duration-150';
        return this.tooltipAlwaysOpen()
            ? base
            : `${base} absolute end-full opacity-0 group-hover:opacity-100 group-focus-within:opacity-100`;
    });

    protected readonly buttonClasses = computed(() => {
        const shapeClass = this.shape() === 'square' ? 'rounded-pi-lg' : 'rounded-full';
        const stateClass = this.disabled()
            ? 'bg-pi-bg-disabled border-pi-border text-pi-text-disabled cursor-not-allowed'
            : `${TYPE_CLASSES[this.type()]} cursor-pointer active:translate-y-[0.5px]`;

        return [
            'inline-flex shrink-0 items-center justify-center border transition-all duration-150',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pi-primary',
            SIZE_CLASSES[this.size()],
            shapeClass,
            stateClass,
        ].join(' ');
    });

    protected onClick(event: MouseEvent): void {
        if (this.disabled()) return;

        if (this.isBackTop() && isPlatformBrowser(this._platformId)) {
            const target = this.backTopTarget();
            if (target) {
                target.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }

        this.clicked.emit(event);
    }
}
