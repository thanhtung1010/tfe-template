import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    afterRenderEffect,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    signal,
    viewChild,
    viewChildren,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { IPiSegmentedOption, PI_SEGMENTED_SIZE } from './segmented.types';

const ICON_SIZES: Record<PI_SEGMENTED_SIZE, number> = {
    sm: 14,
    md: 15,
    lg: 16,
};

@Component({
    selector: 'pi-segmented',
    imports: [IconComponent],
    templateUrl: './segmented.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class PiSegmented {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly options = input<readonly IPiSegmentedOption[]>([]);
    readonly value = model<string>('');
    readonly size = input<PI_SEGMENTED_SIZE>('md');
    readonly block = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly animated = input(true, { transform: booleanAttribute });

    protected readonly trackRef = viewChild<ElementRef<HTMLElement>>('trackRef');
    protected readonly optionButtons = viewChildren<ElementRef<HTMLElement>>('optionBtn');

    protected readonly indicatorRect = signal<{
        left: number;
        top: number;
        width: number;
        height: number;
        ready: boolean;
    }>({
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        ready: false,
    });
    private readonly _indicatorTransitionEnabled = signal(false);

    protected readonly hostClasses = computed(() =>
        this.block() ? 'pi-segmented-host pi-segmented-host--block' : 'pi-segmented-host'
    );

    protected readonly iconSize = computed(() => ICON_SIZES[this.size()]);

    protected readonly trackClasses = computed(() => {
        const classes = ['pi-segmented', `pi-segmented--${this.size()}`];
        if (this.block()) classes.push('pi-segmented--block');
        if (this.animated()) classes.push('pi-segmented--animated');
        return classes.join(' ');
    });

    protected readonly indicatorClasses = computed(() =>
        this.animated() && this._indicatorTransitionEnabled()
            ? 'pi-segmented-indicator pi-segmented-indicator--animated'
            : 'pi-segmented-indicator'
    );

    protected readonly indicatorTransform = computed(() => {
        const rect = this.indicatorRect();
        return `translate(${rect.left}px, ${rect.top}px)`;
    });

    protected readonly resolvedValue = computed(() => {
        const cur = this.value();
        const opts = this.options();
        if (cur && opts.some((o) => o.value === cur)) return cur;
        return opts.find((o) => !o.disabled)?.value ?? opts[0]?.value ?? '';
    });

    private readonly _activeIndex = computed(() => {
        const active = this.resolvedValue();
        return this.options().findIndex((o) => o.value === active);
    });

    protected readonly renderedOptions = computed(() => {
        const active = this.resolvedValue();
        const groupDisabled = this.disabled();

        return this.options().map((opt) => {
            const isDisabled = groupDisabled || Boolean(opt.disabled);
            const selected = opt.value === active;
            const classes = ['pi-segmented-option'];
            if (!opt.label) classes.push('pi-segmented-option--icon-only');
            if (isDisabled) {
                classes.push('pi-segmented-option--disabled');
            } else if (selected) {
                classes.push('pi-segmented-option--selected');
            }

            return {
                ...opt,
                isDisabled,
                selected,
                classes: classes.join(' '),
            };
        });
    });

    constructor() {
        afterRenderEffect(() => {
            this._activeIndex();
            this.size();
            this.block();
            this.options();
            this._updateIndicator();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const trackEl = this.trackRef()?.nativeElement;
            if (!trackEl) return;

            const observer = new ResizeObserver(() => this._updateIndicator());
            observer.observe(trackEl);
            onCleanup(() => observer.disconnect());
        });
    }

    private _updateIndicator(): void {
        const idx = this._activeIndex();
        const btn = idx >= 0 ? this.optionButtons()[idx]?.nativeElement : undefined;
        if (!btn) {
            this.indicatorRect.update((prev) => ({ ...prev, ready: false }));
            return;
        }

        const wasReady = this.indicatorRect().ready;
        this.indicatorRect.set({
            left: btn.offsetLeft,
            top: btn.offsetTop,
            width: btn.offsetWidth,
            height: btn.offsetHeight,
            ready: true,
        });

        if (!wasReady && this._isBrowser) {
            requestAnimationFrame(() => {
                this._indicatorTransitionEnabled.set(true);
            });
        }
    }

    protected selectOption(val: string, isDisabled: boolean): void {
        if (isDisabled) return;
        this.value.set(val);
    }
}
