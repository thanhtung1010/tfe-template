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
import { IconComponent } from 'pi/icon';
import { IPiSegmentedOption, PI_SEGMENTED_SIZE } from './segmented.types';

const TRACK_SIZE_CLASSES: Record<PI_SEGMENTED_SIZE, string> = {
    sm: 'h-8 p-0.5 text-xs',
    md: 'h-9 p-1 text-[13px]',
    lg: 'h-10 p-1 text-sm',
};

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
        this.block() ? 'block w-full' : 'inline-block'
    );

    protected readonly iconSize = computed(() => ICON_SIZES[this.size()]);

    protected readonly trackClasses = computed(() => {
        const sizeCls = TRACK_SIZE_CLASSES[this.size()];
        const widthCls = this.block() ? 'flex w-full' : 'inline-flex';
        return `relative ${widthCls} items-center gap-1 rounded-pi-lg border border-pi-border bg-pi-bg-subtle ${sizeCls}`;
    });

    protected readonly indicatorClasses = computed(() => {
        const base =
            'pointer-events-none absolute top-0 left-0 z-0 rounded-pi-sm border border-pi-border bg-pi-surface shadow-xs';
        const transition =
            this.animated() && this._indicatorTransitionEnabled()
                ? 'transition-[transform,width,height] duration-200 ease-out motion-reduce:transition-none'
                : 'transition-none';
        return `${base} ${transition}`;
    });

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
        const isBlock = this.block();
        const colorTransition = this.animated()
            ? 'transition-colors duration-150 motion-reduce:transition-none'
            : 'transition-none';

        return this.options().map((opt) => {
            const isDisabled = groupDisabled || Boolean(opt.disabled);
            const selected = opt.value === active;
            const padCls = opt.label ? 'px-3' : 'px-2.5';

            let cls = `relative z-10 inline-flex h-full items-center justify-center gap-1.5 rounded-pi-sm bg-transparent font-medium ${colorTransition} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pi-primary/30 ${padCls} `;
            if (isBlock) cls += 'flex-1 ';

            if (isDisabled) {
                cls += 'cursor-not-allowed text-pi-text-disabled ';
            } else if (selected) {
                cls += 'text-pi-text font-semibold ';
            } else {
                cls += 'text-pi-text-secondary hover:text-pi-text cursor-pointer ';
            }

            return {
                ...opt,
                isDisabled,
                selected,
                classes: cls,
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
