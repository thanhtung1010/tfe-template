import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import {
    PI_TYPOGRAPHY_COLOR,
    PI_TYPOGRAPHY_VARIANT,
    PI_TYPOGRAPHY_WEIGHT,
} from './typography.types';

const VARIANT_CLASSES: Record<PI_TYPOGRAPHY_VARIANT, string> = {
    h1: 'pi-typography--h1',
    h2: 'pi-typography--h2',
    h3: 'pi-typography--h3',
    h4: 'pi-typography--h4',
    h5: 'pi-typography--h5',
    subtitle1: 'pi-typography--subtitle1',
    subtitle2: 'pi-typography--subtitle2',
    subtitle3: 'pi-typography--subtitle3',
    body1: 'pi-typography--body1',
    body2: 'pi-typography--body2',
    body3: 'pi-typography--body3',
    caption1: 'pi-typography--caption1',
    caption2: 'pi-typography--caption2',
};

const DEFAULT_WEIGHT_BY_VARIANT: Record<PI_TYPOGRAPHY_VARIANT, PI_TYPOGRAPHY_WEIGHT> = {
    h1: 'bold',
    h2: 'bold',
    h3: 'semibold',
    h4: 'semibold',
    h5: 'semibold',
    subtitle1: 'semibold',
    subtitle2: 'semibold',
    subtitle3: 'medium',
    body1: 'normal',
    body2: 'normal',
    body3: 'normal',
    caption1: 'normal',
    caption2: 'medium',
};

const WEIGHT_CLASSES: Record<PI_TYPOGRAPHY_WEIGHT, string> = {
    normal: 'pi-typography--weight-normal',
    medium: 'pi-typography--weight-medium',
    semibold: 'pi-typography--weight-semibold',
    bold: 'pi-typography--weight-bold',
};

const COLOR_CLASSES: Record<PI_TYPOGRAPHY_COLOR, string> = {
    primary: 'pi-typography--color-primary',
    secondary: 'pi-typography--color-secondary',
    tertiary: 'pi-typography--color-tertiary',
    disabled: 'pi-typography--color-disabled',
    highlight: 'pi-typography--color-highlight',
    success: 'pi-typography--color-success',
    warning: 'pi-typography--color-warning',
    danger: 'pi-typography--color-danger',
};

function transformEllipsis(value: unknown): boolean | number {
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (typeof value === 'string') {
        if (value === 'true') return true;
        if (value === 'false') return false;
        const num = Number(value);
        if (!Number.isNaN(num) && num > 0) return num;
    }
    return false;
}

function transformCopyable(value: unknown): boolean | string {
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (typeof value === 'string') {
        if (value === 'false') return false;
        if (value === 'true') return true;
        return value;
    }
    return false;
}

@Component({
    selector: 'pi-typography, [pi-typography], [pi-text]',
    imports: [IconComponent],
    templateUrl: './typography.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class TypographyComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly _isCustomTag =
        this._elementRef.nativeElement.tagName.toLowerCase() === 'pi-typography';
    private readonly _projectedContent =
        viewChild<ElementRef<HTMLElement>>('projectedContent');

    readonly variant = input<PI_TYPOGRAPHY_VARIANT>('body2');
    readonly color = input<PI_TYPOGRAPHY_COLOR>('primary');
    readonly weight = input<PI_TYPOGRAPHY_WEIGHT | undefined>(undefined);
    readonly underline = input(false, { transform: booleanAttribute });
    readonly delete = input(false, { transform: booleanAttribute });
    readonly code = input(false, { transform: booleanAttribute });
    readonly ellipsis = input<boolean | number, unknown>(false, {
        transform: transformEllipsis,
    });
    readonly copyable = input<boolean | string, unknown>(false, {
        transform: transformCopyable,
    });
    readonly copyLabel = input<string>('Copy text');
    readonly copiedLabel = input<string>('Copied to clipboard');

    readonly copied = output<string>();

    private readonly _justCopied = signal(false);

    protected readonly isCopyable = computed(() => {
        const val = this.copyable();
        return val === true || (typeof val === 'string' && val.length > 0);
    });

    protected readonly copyIconName = computed(() =>
        this._justCopied() ? 'check' : 'copy'
    );

    protected readonly copyButtonLabel = computed(() =>
        this._justCopied() ? this.copiedLabel() : this.copyLabel()
    );

    protected readonly lineClampStyle = computed<number | null>(() => {
        const ell = this.ellipsis();
        return typeof ell === 'number' && ell >= 2 ? ell : null;
    });

    protected readonly hostClasses = computed(() => {
        const variant = this.variant();
        const resolvedWeight = this.weight() ?? DEFAULT_WEIGHT_BY_VARIANT[variant];
        const ell = this.ellipsis();

        const classes = [
            'pi-typography',
            VARIANT_CLASSES[variant],
            WEIGHT_CLASSES[resolvedWeight],
            COLOR_CLASSES[this.color()],
        ];

        if (this.isCopyable()) {
            classes.push('pi-typography--copyable');
        } else if (ell !== false) {
            classes.push('pi-typography--ellipsis-host');
        } else if (this._isCustomTag && !this.code()) {
            classes.push('pi-typography--block');
        }

        return classes.join(' ');
    });

    protected readonly contentClasses = computed(() => {
        const classes: string[] = [];

        if (this.underline() && this.delete()) {
            classes.push('pi-typography-content--underline-delete');
        } else if (this.underline()) {
            classes.push('pi-typography-content--underline');
        } else if (this.delete()) {
            classes.push('pi-typography-content--delete');
        }

        const ell = this.ellipsis();
        if (ell === true || ell === 1) {
            classes.push('pi-typography-content--ellipsis-single');
        } else if (typeof ell === 'number' && ell >= 2) {
            classes.push('pi-typography-content--ellipsis-multi');
        }

        return classes.join(' ');
    });

    protected async onCopy(event: MouseEvent): Promise<void> {
        event.stopPropagation();
        if (!isPlatformBrowser(this._platformId)) return;

        const copyInput = this.copyable();
        const textToCopy =
            typeof copyInput === 'string' && copyInput.length > 0
                ? copyInput
                : (this._projectedContent()?.nativeElement.textContent ?? '').trim();

        if (!textToCopy) return;

        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(textToCopy);
            }
            this._justCopied.set(true);
            this.copied.emit(textToCopy);
            setTimeout(() => this._justCopied.set(false), 1600);
        } catch {
            // Clipboard access denied; ignore gracefully.
        }
    }
}
