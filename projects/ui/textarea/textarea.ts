import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { PI_TEXTAREA_RESIZE, PI_TEXTAREA_STATUS } from './textarea.types';

const RESIZE_CLASSES: Record<PI_TEXTAREA_RESIZE, string> = {
    none: 'resize-none',
    vertical: 'resize-y',
    both: 'resize',
};

@Component({
    selector: 'pi-textarea',
    templateUrl: './textarea.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiTextareaComponent),
            multi: true,
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class PiTextareaComponent implements ControlValueAccessor {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);
    private readonly _nativeTextarea = viewChild<ElementRef<HTMLTextAreaElement>>('nativeTextarea');

    readonly value = model<string>('');
    readonly placeholder = input<string>('');
    readonly rows = input<number>(4);
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly maxLength = input<number | null>(null);
    readonly showCount = input(false, { transform: booleanAttribute });
    readonly autoSize = input(false, { transform: booleanAttribute });
    readonly resize = input<PI_TEXTAREA_RESIZE>('vertical');
    readonly status = input<PI_TEXTAREA_STATUS>('default');
    readonly inputId = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);

    private readonly _focused = signal(false);
    private readonly _cvaDisabled = signal(false);

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());

    protected readonly effectiveStatus = computed<PI_TEXTAREA_STATUS>(() => {
        if (this.status() === 'error' || this.invalid()) return 'error';
        return 'default';
    });

    protected readonly ariaInvalid = computed(() =>
        this.effectiveStatus() === 'error' ? 'true' : null
    );

    protected readonly countText = computed(() => {
        if (!this.showCount()) return null;
        const len = this.value().length;
        const max = this.maxLength();
        return max !== null ? `${len} / ${max}` : `${len}`;
    });

    protected readonly wrapperClasses = computed(() => {
        const base =
            'relative flex w-full flex-col rounded-pi-md border transition-all duration-150';
        const disabled = this.isDisabled();
        const focused = this._focused();
        const isError = this.effectiveStatus() === 'error';

        if (disabled) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        if (isError) {
            return focused
                ? `${base} border-pi-error bg-pi-surface ring-2 ring-pi-error/20`
                : `${base} border-pi-error bg-pi-surface hover:border-pi-error-hover`;
        }
        return focused
            ? `${base} border-pi-primary bg-pi-surface ring-2 ring-pi-primary/20`
            : `${base} border-pi-border-strong bg-pi-surface hover:border-pi-border-hover`;
    });

    protected readonly textareaClasses = computed(() => {
        const resizeCls = this.autoSize() ? 'resize-none overflow-hidden' : RESIZE_CLASSES[this.resize()];
        const padBottom = this.showCount() ? 'pb-6' : 'pb-2.5';
        const tone = this.isDisabled()
            ? 'cursor-not-allowed text-pi-text-disabled placeholder:text-pi-text-disabled'
            : 'text-pi-text placeholder:text-pi-text-muted';
        return `w-full bg-transparent px-3.5 pt-2.5 ${padBottom} text-sm leading-relaxed outline-none ${resizeCls} ${tone}`;
    });

    constructor() {
        afterNextRender(() => {
            this._syncAutoSize();
        });

        effect(() => {
            this.value();
            this.autoSize();
            this._syncAutoSize();
        });
    }

    private _syncAutoSize(): void {
        if (!this._isBrowser || !this.autoSize()) return;
        const el = this._nativeTextarea()?.nativeElement;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
    }

    protected onInput(event: Event): void {
        const next = (event.target as HTMLTextAreaElement).value;
        this.value.set(next);
        this._onChange(next);
        this._syncAutoSize();
    }

    protected onFocus(): void {
        this._focused.set(true);
    }

    protected onBlur(): void {
        this._focused.set(false);
        this._onTouched();
    }

    writeValue(value: string | null): void {
        this.value.set(value ?? '');
        this._syncAutoSize();
    }

    registerOnChange(fn: (value: string) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}

export { PiTextareaComponent as PiTextarea };
