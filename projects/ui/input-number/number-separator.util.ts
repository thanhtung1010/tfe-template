function escapeRegExp(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Formats a number or numeric string with thousand separators.
 */
export function formatNumberWithSeparator(
    value: number | string | null | undefined,
    separator = ',',
    decimalSeparator = '.'
): string {
    if (value === null || value === undefined || value === '') return '';
    const raw = typeof value === 'number' ? (Number.isNaN(value) ? '' : String(value)) : value.trim();
    if (!raw) return '';

    const isNegative = raw.startsWith('-');
    const unsigned = isNegative ? raw.slice(1) : raw;
    const dotIdx = unsigned.indexOf('.');
    const intPart = dotIdx === -1 ? unsigned : unsigned.slice(0, dotIdx);
    const decPart = dotIdx === -1 ? '' : unsigned.slice(dotIdx + 1);

    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    const sign = isNegative ? '-' : '';

    if (dotIdx !== -1) {
        return `${sign}${formattedInt}${decimalSeparator}${decPart}`;
    }
    return `${sign}${formattedInt}`;
}

/**
 * Strips thousand separators and normalizes the decimal separator to '.'.
 */
export function stripNumberSeparator(
    text: string,
    separator = ',',
    decimalSeparator = '.'
): string {
    if (!text) return '';
    let result = text.trim();
    if (separator) {
        result = result.replace(new RegExp(escapeRegExp(separator), 'g'), '');
    }
    if (decimalSeparator && decimalSeparator !== '.') {
        result = result.replace(new RegExp(escapeRegExp(decimalSeparator), 'g'), '.');
    }
    return result;
}

/**
 * Sanitizes raw user input into a valid numeric string (optional leading '-', digits, one '.').
 */
export function sanitizeNumericText(raw: string): string {
    let out = '';
    let hasDot = false;
    for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        if (ch === '-' && out.length === 0) {
            out += ch;
        } else if (ch >= '0' && ch <= '9') {
            out += ch;
        } else if (ch === '.' && !hasDot) {
            hasDot = true;
            out += ch;
        }
    }
    return out;
}

/**
 * Computes the caret index in a newly formatted string matching the count of numeric chars before the old caret.
 */
export function computeCaretIndex(
    formatted: string,
    numericCharsBeforeCaret: number,
    decimalSeparator = '.'
): number {
    if (numericCharsBeforeCaret <= 0) return 0;
    let seen = 0;
    for (let i = 0; i < formatted.length; i++) {
        const ch = formatted[i];
        if ((ch >= '0' && ch <= '9') || ch === '-' || ch === decimalSeparator) {
            seen++;
            if (seen >= numericCharsBeforeCaret) {
                return i + 1;
            }
        }
    }
    return formatted.length;
}
