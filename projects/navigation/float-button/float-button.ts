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
import { IconComponent } from '@pi/base/icon';
import {
    PI_FLOAT_BUTTON_SHAPE,
    PI_FLOAT_BUTTON_SIZE,
    PI_FLOAT_BUTTON_TYPE,
} from './float-button.types';

let nextFloatTooltipSeq = 0;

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
    imports: [IconComponent],
    templateUrl: './float-button.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class FloatButtonComponent {
    private readonly _platformId = inject(PLATFORM_ID);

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
    readonly backTopAriaLabel = input<string>('Back to top');
    readonly defaultAriaLabel = input<string>('Floating action');

    readonly clicked = output<MouseEvent>();

    private readonly _scrollReached = signal(false);

    constructor() {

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
        return this.isBackTop() ? 'arrow-up' : 'sparkles';
    });

    protected readonly iconSize = computed(() => (this.size() === 'sm' ? 16 : 18));

    protected readonly resolvedAriaLabel = computed(() => {
        const explicit = this.ariaLabel();
        if (explicit) return explicit;
        const tip = this.tooltip();
        if (tip) return tip;
        return this.isBackTop() ? this.backTopAriaLabel() : this.defaultAriaLabel();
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
        this.floating() ? 'pi-float-button-host pi-float-button-host--floating' : 'pi-float-button-host'
    );

    protected readonly tooltipClasses = computed(() =>
        this.tooltipAlwaysOpen()
            ? 'pi-float-button-tooltip pi-float-button-tooltip--always-open'
            : 'pi-float-button-tooltip'
    );

    protected readonly buttonClasses = computed(() => {
        const classes = [
            'pi-float-button',
            `pi-float-button--${this.size()}`,
            `pi-float-button--${this.shape()}`,
            `pi-float-button--${this.type()}`,
        ];
        if (this.disabled()) {
            classes.push('pi-float-button--disabled');
        }
        return classes.join(' ');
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
