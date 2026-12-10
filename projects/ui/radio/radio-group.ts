import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    afterRenderEffect,
    booleanAttribute,
    computed,
    contentChildren,
    effect,
    forwardRef,
    inject,
    input,
    model,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PiRadio } from './radio';
import {
    PI_RADIO_BUTTON_STYLE,
    PI_RADIO_DIRECTION,
    PI_RADIO_OPTION_TYPE,
} from './radio.types';

let nextGroupId = 0;

@Component({
    selector: 'pi-radio-group',
    templateUrl: './radio-group.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiRadioGroup),
            multi: true,
        },
    ],
    host: {
        class: 'block',
        role: 'radiogroup',
    },
})
export class PiRadioGroup implements ControlValueAccessor {
    private readonly _autoName = `pi-radio-group-${++nextGroupId}`;
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    readonly value = model<string | number | null>(null);
    readonly direction = input<PI_RADIO_DIRECTION>('horizontal');
    readonly optionType = input<PI_RADIO_OPTION_TYPE>('default');
    readonly buttonStyle = input<PI_RADIO_BUTTON_STYLE>('outline');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly animated = input(true, { transform: booleanAttribute });
    readonly name = input<string>('');

    protected readonly groupRef = viewChild<ElementRef<HTMLElement>>('groupRef');
    protected readonly radios = contentChildren(forwardRef(() => PiRadio));

    protected readonly indicatorRect = signal<{
        readonly left: number;
        readonly top: number;
        readonly width: number;
        readonly height: number;
        readonly ready: boolean;
    }>({ left: 0, top: 0, width: 0, height: 0, ready: false });

    private readonly _indicatorTransitionEnabled = signal(false);
    private readonly _cvaDisabled = signal(false);
    private _onChange: (value: string | number | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    readonly groupName = computed(() => this.name() || this._autoName);
    protected readonly isButtonMode = computed(
        () => this.optionType() === 'button' && this.buttonStyle() === 'solid'
    );

    protected readonly containerClasses = computed(() => {
        if (this.optionType() === 'button') {
            if (this.buttonStyle() === 'solid') {
                return 'relative inline-flex h-10 items-center gap-1 rounded-pi-md border border-pi-border bg-pi-bg-subtle p-1';
            }
            return 'inline-flex flex-wrap items-center gap-2';
        }
        return this.direction() === 'vertical'
            ? 'flex flex-col gap-3'
            : 'flex flex-wrap items-center gap-x-6 gap-y-2.5';
    });

    protected readonly indicatorClasses = computed(() => {
        const rect = this.indicatorRect();
        if (!rect.ready || !this.isButtonMode()) return 'hidden';

        const trans =
            this.animated() && this._indicatorTransitionEnabled()
                ? 'transition-[transform,width,height] duration-200 ease-out motion-reduce:transition-none'
                : 'transition-none';

        const bg = this.isDisabled() ? 'bg-pi-bg-muted' : 'bg-pi-primary shadow-xs';
        return `pointer-events-none absolute top-0 left-0 z-0 rounded-pi-sm ${bg} ${trans}`;
    });

    protected readonly indicatorTransform = computed(() => {
        const rect = this.indicatorRect();
        return `translate(${rect.left}px, ${rect.top}px)`;
    });

    protected readonly indicatorWidth = computed(() => `${this.indicatorRect().width}px`);
    protected readonly indicatorHeight = computed(() => `${this.indicatorRect().height}px`);

    constructor() {
        afterRenderEffect(() => {
            this.value();
            this.optionType();
            this.buttonStyle();
            this.radios();
            this._updateIndicator();
        });

        effect((onCleanup) => {
            if (!this._isBrowser || typeof ResizeObserver === 'undefined') return;
            const groupEl = this.groupRef()?.nativeElement;
            if (!groupEl) return;

            const observer = new ResizeObserver(() => this._updateIndicator());
            observer.observe(groupEl);
            onCleanup(() => observer.disconnect());
        });
    }

    private _updateIndicator(): void {
        if (!this.isButtonMode()) {
            if (this.indicatorRect().ready) {
                this.indicatorRect.update((prev) => ({ ...prev, ready: false }));
            }
            return;
        }

        const groupEl = this.groupRef()?.nativeElement;
        const activeVal = this.value();
        const activeRadio =
            activeVal !== null && activeVal !== undefined
                ? this.radios().find((r) => r.value() === activeVal)
                : undefined;

        if (!groupEl || !activeRadio) {
            if (this.indicatorRect().ready) {
                this.indicatorRect.update((prev) => ({ ...prev, ready: false }));
            }
            return;
        }

        const activeEl = activeRadio.el.nativeElement;
        const groupRect = groupEl.getBoundingClientRect();
        const itemRect = activeEl.getBoundingClientRect();
        const wasReady = this.indicatorRect().ready;

        this.indicatorRect.set({
            left: itemRect.left - groupRect.left + groupEl.scrollLeft,
            top: itemRect.top - groupRect.top + groupEl.scrollTop,
            width: itemRect.width,
            height: itemRect.height,
            ready: true,
        });

        if (!wasReady && this._isBrowser) {
            requestAnimationFrame(() => {
                this._indicatorTransitionEnabled.set(true);
            });
        }
    }

    selectValue(itemValue: string | number): void {
        if (this.isDisabled()) return;
        this.value.set(itemValue);
        this._onChange(itemValue);
        this._onTouched();
    }

    markTouched(): void {
        this._onTouched();
    }

    writeValue(value: string | number | null): void {
        this.value.set(value ?? null);
    }

    registerOnChange(fn: (value: string | number | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
