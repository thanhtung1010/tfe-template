import { isPlatformBrowser } from '@angular/common';
import {
    Directive,
    ElementRef,
    PLATFORM_ID,
    computed,
    forwardRef,
    inject,
    input,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
    computeCaretIndex,
    formatNumberWithSeparator,
    sanitizeNumericText,
    stripNumberSeparator,
} from './number-separator.util';

@Directive({
    selector: 'input[piNumberSeparator]',
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiNumberSeparatorDirective),
            multi: true,
        },
    ],
    host: {
        '(input)': 'onInput($event)',
        '(blur)': 'onBlur()',
    },
})
export class PiNumberSeparatorDirective implements ControlValueAccessor {
    private readonly _el = inject(ElementRef<HTMLInputElement>);
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    readonly piNumberSeparator = input<string | boolean>(',');
    readonly decimalSeparator = input<string>('.');

    private _onChange: (value: number | null) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    private readonly _separator = computed(() => {
        const val = this.piNumberSeparator();
        if (val === false) return '';
        if (val === true || val === '') return ',';
        return val;
    });

    protected onInput(event: Event): void {
        const inputEl = event.target as HTMLInputElement;
        const sep = this._separator();
        const decSep = this.decimalSeparator();
        const raw = inputEl.value;
        const caret = inputEl.selectionStart ?? raw.length;

        const beforeCaret = raw.slice(0, caret);
        const numericBefore = sanitizeNumericText(
            stripNumberSeparator(beforeCaret, sep, decSep)
        ).length;

        const cleanNumeric = sanitizeNumericText(stripNumberSeparator(raw, sep, decSep));
        const formatted = sep
            ? formatNumberWithSeparator(cleanNumeric, sep, decSep)
            : cleanNumeric;

        if (inputEl.value !== formatted) {
            inputEl.value = formatted;
            if (this._isBrowser) {
                const nextCaret = computeCaretIndex(formatted, numericBefore, decSep);
                inputEl.setSelectionRange(nextCaret, nextCaret);
            }
        }

        if (cleanNumeric === '' || cleanNumeric === '-' || cleanNumeric === '.') {
            this._onChange(null);
            return;
        }

        const parsed = Number(cleanNumeric);
        this._onChange(Number.isNaN(parsed) || !Number.isFinite(parsed) ? null : parsed);
    }

    protected onBlur(): void {
        const inputEl = this._el.nativeElement;
        const sep = this._separator();
        const decSep = this.decimalSeparator();
        const cleanNumeric = sanitizeNumericText(stripNumberSeparator(inputEl.value, sep, decSep));
        if (cleanNumeric === '' || cleanNumeric === '-' || cleanNumeric === '.') {
            inputEl.value = '';
        } else {
            const parsed = Number(cleanNumeric);
            if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
                inputEl.value = sep
                    ? formatNumberWithSeparator(parsed, sep, decSep)
                    : String(parsed);
            }
        }
        this._onTouched();
    }

    writeValue(value: number | string | null): void {
        const sep = this._separator();
        const decSep = this.decimalSeparator();
        if (value === null || value === undefined || value === '') {
            this._el.nativeElement.value = '';
            return;
        }
        this._el.nativeElement.value = sep
            ? formatNumberWithSeparator(value, sep, decSep)
            : String(value);
    }

    registerOnChange(fn: (value: number | null) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._el.nativeElement.disabled = isDisabled;
    }
}
