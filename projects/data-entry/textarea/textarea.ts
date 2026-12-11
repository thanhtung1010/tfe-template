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
        class: 'pi-textarea-host',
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
        const classes = ['pi-textarea'];
        if (this.isDisabled()) {
            classes.push('pi-textarea--disabled');
        } else {
            if (this.effectiveStatus() === 'error') classes.push('pi-textarea--error');
            if (this._focused()) classes.push('pi-textarea--focused');
        }
        return classes.join(' ');
    });

    protected readonly textareaClasses = computed(() => {
        const classes = [
            'pi-textarea-control',
            this.autoSize()
                ? 'pi-textarea-control--autosize'
                : `pi-textarea-control--resize-${this.resize()}`,
        ];
        if (this.showCount()) classes.push('pi-textarea-control--with-count');
        if (this.isDisabled()) classes.push('pi-textarea-control--disabled');
        return classes.join(' ');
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
