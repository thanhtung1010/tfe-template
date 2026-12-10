import { Pipe, PipeTransform } from '@angular/core';
import { formatNumberWithSeparator } from './number-separator.util';

@Pipe({
    name: 'piNumberSeparator',
    pure: true,
})
export class PiNumberSeparatorPipe implements PipeTransform {
    transform(
        value: number | string | null | undefined,
        separator = ',',
        decimalSeparator = '.',
        precision?: number
    ): string {
        if (value === null || value === undefined || value === '') return '';
        if (precision !== undefined && precision >= 0) {
            const num = typeof value === 'number' ? value : Number(value);
            if (Number.isNaN(num) || !Number.isFinite(num)) return '';
            return formatNumberWithSeparator(num.toFixed(precision), separator, decimalSeparator);
        }
        return formatNumberWithSeparator(value, separator, decimalSeparator);
    }
}
