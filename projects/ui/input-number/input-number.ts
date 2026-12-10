import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    numberAttribute,
    output,
    signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from 'pi/icon';
import {
    PI_INPUT_NUMBER_CONTROLS_MODE,
    PI_INPUT_NUMBER_SIZE,
    PI_INPUT_NUMBER_STATUS,
} from './input-number.types';
import {
    computeCaretIndex,
    formatNumberWithSeparator,
    sanitizeNumericText,
    stripNumberSeparator,
} from './number-separator.util';

const SIZE_CLASSES: Record<PI_INPUT_NUMBER_SIZE, string> = {
    sm: 'h-8 text-[13px]',
    md: 'h-9 text-sm',
    lg: 'h-10 text-sm',
};

const SPLIT_BTN_WIDTH: Record<PI_INPUT_NUMBER_SIZE, string> = {
    sm: 'w-8',
    md: 'w-9',
    lg: 'w-10',
};

function parseOptionalNumber(v: unknown): number | undefined {
    if (v === undefined || v === null || v === '') return undefined;
    const n = numberAttribute(v);
    return Number.isNaN(n) ? undefined : n;
}

@Component({
    selector: 'pi-input-number',
    imports: [IconComponent],
    templateUrl: './input-number.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiInputNumber),
            multi: true,
        },
    ],
    host: {
        class: 'inline-flex w-full align-middle',
    },
})
export class PiInputNumber implements ControlValueAccessor {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    readonly value = model<number | null>(null);
    readonly size = input<PI_INPUT_NUMBER_SIZE>('lg');
    readonly min = input<number | undefined, unknown>(undefined, { transform: parseOptionalNumber });
    readonly max = input<number | undefined, unknown>(undefined, { transform: parseOptionalNumber });
    readonly step = input<number, unknown>(1, { transform: numberAttribute });
    readonly precision = input<number | undefined, unknown>(undefined, {
        transform: parseOptionalNumber,
    });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly status = input<PI_INPUT_NUMBER_STATUS>('default');
    readonly placeholder = input<string>('');
    readonly prefix = input<string | undefined>(undefined);
    readonly suffix = input<string | undefined>(undefined);
    readonly controlsMode = input<PI_INPUT_NUMBER_CONTROLS_MODE>('stacked');
    readonly separator = input<boolean | string>(false);
    readonly decimalSeparator = input<string>('.');
    readonly name = input<string>('');
    readonly inputId = input<string | undefined>(undefined);
    readonly ariaLabel = input<string | undefined>(undefined);

    readonly touch = output<void>();

    private readonly _cvaDisabled = signal(false);
    private readonly _focused = signal(false);
    private readonly _rawText = signal('');

    private _onChange: (value: number | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        effect(() => {
            const val = this.value();
            if (!this._focused()) {
                this._rawText.set(this.formatValue(val));
            }
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isInteractive = computed(() => !this.isDisabled() && !this.readonly());
    protected readonly isSplit = computed(() => this.controlsMode() === 'split');
    protected readonly isStacked = computed(() => this.controlsMode() === 'stacked');
    private readonly _resolvedSeparator = computed(() => {
        const sep = this.separator();
        if (sep === false) return '';
        if (sep === true || sep === '') return ',';
        return sep;
    });

    protected readonly effectiveStatus = computed<PI_INPUT_NUMBER_STATUS>(() => {
        if (this.status() === 'error' || this.invalid()) return 'error';
        return 'default';
    });

    protected readonly displayValue = computed(() => this._rawText());

    protected readonly canDecrement = computed(() => {
        if (!this.isInteractive()) return false;
        const minVal = this.min();
        const cur = this.value();
        return minVal === undefined || cur === null || cur > minVal;
    });

    protected readonly canIncrement = computed(() => {
        if (!this.isInteractive()) return false;
        const maxVal = this.max();
        const cur = this.value();
        return maxVal === undefined || cur === null || cur < maxVal;
    });

    protected readonly wrapperClasses = computed(() => {
        const sizeCls = SIZE_CLASSES[this.size()];
        const base = `inline-flex w-full min-w-0 items-center overflow-hidden rounded-pi-md border transition-all duration-150 ${sizeCls}`;

        if (this.isDisabled()) {
            return `${base} border-pi-border bg-pi-bg-disabled text-pi-text-disabled cursor-not-allowed`;
        }
        if (this.effectiveStatus() === 'error') {
            return this._focused()
                ? `${base} border-pi-error bg-pi-surface ring-2 ring-pi-error/20`
                : `${base} border-pi-error bg-pi-surface hover:border-pi-error-hover`;
        }
        return this._focused()
            ? `${base} border-pi-primary bg-pi-surface ring-2 ring-pi-primary/20`
            : `${base} border-pi-border-strong bg-pi-surface hover:border-pi-border-hover`;
    });

    protected readonly inputClasses = computed(() => {
        const align = this.isSplit() ? 'text-center' : 'text-left';
        const color = this.isDisabled()
            ? 'text-pi-text-disabled placeholder:text-pi-text-disabled cursor-not-allowed'
            : 'text-pi-text placeholder:text-pi-text-muted';
        return `w-full min-w-0 flex-1 bg-transparent font-mono font-medium outline-none tabular-nums ${align} ${color}`;
    });

    protected readonly affixClasses = computed(() =>
        this.isDisabled()
            ? 'shrink-0 select-none font-medium text-pi-text-disabled'
            : 'shrink-0 select-none font-medium text-pi-text-muted'
    );

    protected readonly splitBtnClasses = computed(() => {
        const width = SPLIT_BTN_WIDTH[this.size()];
        return `inline-flex h-full shrink-0 items-center justify-center bg-pi-bg-subtle text-pi-text-secondary transition-colors hover:bg-pi-surface-hover hover:text-pi-text disabled:cursor-not-allowed disabled:text-pi-text-disabled disabled:hover:bg-pi-bg-subtle ${width}`;
    });

    protected readonly stackedBtnClasses = computed(
        () =>
            'inline-flex w-7 flex-1 items-center justify-center text-pi-text-muted transition-colors hover:bg-pi-surface-hover hover:text-pi-text disabled:cursor-not-allowed disabled:text-pi-text-disabled disabled:hover:bg-transparent'
    );

    protected readonly ariaInvalid = computed(() =>
        this.effectiveStatus() === 'error' ? 'true' : null
    );

    writeValue(value: number | null): void {
        const next = value === undefined || value === null || Number.isNaN(value) ? null : value;
        this.value.set(next);
        this._rawText.set(this.formatValue(next));
    }

    registerOnChange(fn: (value: number | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    protected onNativeInput(event: Event): void {
        if (!this.isInteractive()) return;
        const inputEl = event.target as HTMLInputElement;
        const sep = this._resolvedSeparator();
        const decSep = this.decimalSeparator();
        const raw = inputEl.value;

        if (!sep) {
            this._rawText.set(raw);
            if (raw.trim() === '') {
                this.value.set(null);
                this._onChange(null);
                return;
            }
            const parsed = Number(raw);
            if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
                this.value.set(parsed);
                this._onChange(parsed);
            }
            return;
        }

        const caret = inputEl.selectionStart ?? raw.length;
        const beforeCaret = raw.slice(0, caret);
        const numericBefore = sanitizeNumericText(
            stripNumberSeparator(beforeCaret, sep, decSep)
        ).length;
        const cleanNumeric = sanitizeNumericText(stripNumberSeparator(raw, sep, decSep));
        const formatted = formatNumberWithSeparator(cleanNumeric, sep, decSep);

        this._rawText.set(formatted);
        if (inputEl.value !== formatted) {
            inputEl.value = formatted;
            if (this._isBrowser) {
                const nextCaret = computeCaretIndex(formatted, numericBefore, decSep);
                inputEl.setSelectionRange(nextCaret, nextCaret);
            }
        }

        if (cleanNumeric === '' || cleanNumeric === '-' || cleanNumeric === '.') {
            this.value.set(null);
            this._onChange(null);
            return;
        }

        const parsed = Number(cleanNumeric);
        if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
            this.value.set(parsed);
            this._onChange(parsed);
        }
    }

    protected onNativeFocus(): void {
        this._focused.set(true);
    }

    protected onNativeBlur(): void {
        this._focused.set(false);
        this.commitClampedValue();
        this._onTouched();
        this.touch.emit();
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (!this.isInteractive()) return;
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            this.stepBy(1);
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            this.stepBy(-1);
        }
    }

    protected onStepUp(): void {
        if (!this.canIncrement()) return;
        this.stepBy(1);
    }

    protected onStepDown(): void {
        if (!this.canDecrement()) return;
        this.stepBy(-1);
    }

    private stepBy(direction: 1 | -1): void {
        const step = this.step() || 1;
        const base = this.value() ?? this.min() ?? 0;
        const precision = this.inferStepPrecision(step);
        const factor = Math.pow(10, precision);
        const rawNext = Math.round((base + direction * step) * factor) / factor;
        const clamped = this.clampAndRound(rawNext);
        this.value.set(clamped);
        this._rawText.set(this.formatValue(clamped));
        this._onChange(clamped);
    }

    private commitClampedValue(): void {
        const sep = this._resolvedSeparator();
        const decSep = this.decimalSeparator();
        const raw = this._rawText().trim();
        const text = sep ? sanitizeNumericText(stripNumberSeparator(raw, sep, decSep)) : raw;
        if (text === '' || text === '-' || text === '.') {
            this.value.set(null);
            this._rawText.set('');
            this._onChange(null);
            return;
        }

        const parsed = Number(text);
        if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
            this._rawText.set(this.formatValue(this.value()));
            return;
        }

        const clamped = this.clampAndRound(parsed);
        this.value.set(clamped);
        this._rawText.set(this.formatValue(clamped));
        this._onChange(clamped);
    }

    private clampAndRound(val: number): number {
        let next = val;
        const minVal = this.min();
        const maxVal = this.max();
        if (minVal !== undefined && next < minVal) next = minVal;
        if (maxVal !== undefined && next > maxVal) next = maxVal;
        const prec = this.precision();
        if (prec !== undefined && prec >= 0) {
            next = Number(next.toFixed(prec));
        }
        return next;
    }

    private formatValue(val: number | null): string {
        if (val === null || Number.isNaN(val)) return '';
        const prec = this.precision();
        const base = prec !== undefined && prec >= 0 ? val.toFixed(prec) : String(val);
        const sep = this._resolvedSeparator();
        return sep ? formatNumberWithSeparator(base, sep, this.decimalSeparator()) : base;
    }

    private inferStepPrecision(step: number): number {
        const explicit = this.precision();
        if (explicit !== undefined && explicit >= 0) return explicit;
        const str = String(step);
        const dot = str.indexOf('.');
        return dot === -1 ? 0 : str.length - dot - 1;
    }
}
