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
import { PI_ICON_CHECK, PI_ICON_COPY, SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import {
    PI_TYPOGRAPHY_COLOR,
    PI_TYPOGRAPHY_VARIANT,
    PI_TYPOGRAPHY_WEIGHT,
} from './typography.types';

const VARIANT_CLASSES: Record<PI_TYPOGRAPHY_VARIANT, string> = {
    h1: 'text-[40px] leading-[46px] sm:text-[64px] sm:leading-[68px] tracking-[-0.02em]',
    h2: 'text-[34px] leading-[40px] sm:text-[48px] sm:leading-[54px] tracking-[-0.02em]',
    h3: 'text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] tracking-[-0.015em]',
    h4: 'text-[24px] leading-[32px] sm:text-[28px] sm:leading-[36px] tracking-[-0.01em]',
    h5: 'text-[20px] leading-[28px] tracking-[-0.01em]',
    subtitle1: 'text-[17px] leading-[24px]',
    subtitle2: 'text-[15px] leading-[22px]',
    subtitle3: 'text-[13px] leading-[18px]',
    body1: 'text-[17px] leading-[26px]',
    body2: 'text-[15px] leading-[22px]',
    body3: 'text-[13px] leading-[20px]',
    caption1: 'text-[12px] leading-[16px] tracking-[0.01em]',
    caption2: 'text-[11px] leading-[14px] tracking-[0.01em]',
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
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
};

const COLOR_CLASSES: Record<PI_TYPOGRAPHY_COLOR, string> = {
    primary: 'text-pi-text',
    secondary: 'text-pi-text-secondary',
    tertiary: 'text-pi-text-muted',
    disabled: 'text-pi-text-disabled',
    highlight: 'text-pi-highlight',
    success: 'text-pi-success',
    warning: 'text-pi-warning',
    danger: 'text-pi-error',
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
    imports: [SvgLoaderComponent],
    templateUrl: './typography.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class TypographyComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly _svgService = inject(SvgLoaderService);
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

    readonly copied = output<string>();

    private readonly _justCopied = signal(false);

    constructor() {
        this._svgService.registerIcons({
            'pi-copy': PI_ICON_COPY,
            'pi-check': PI_ICON_CHECK,
        });
    }

    protected readonly isCopyable = computed(() => {
        const val = this.copyable();
        return val === true || (typeof val === 'string' && val.length > 0);
    });

    protected readonly copyIconName = computed(() =>
        this._justCopied() ? 'pi-check' : 'pi-copy'
    );

    protected readonly copyButtonLabel = computed(() =>
        this._justCopied() ? 'Copied to clipboard' : 'Copy text'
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
            VARIANT_CLASSES[variant],
            WEIGHT_CLASSES[resolvedWeight],
            COLOR_CLASSES[this.color()],
        ];

        if (this.isCopyable()) {
            classes.push('inline-flex items-center min-w-0 max-w-full');
        } else if (ell !== false) {
            classes.push('block min-w-0 max-w-full');
        } else if (this._isCustomTag && !this.code()) {
            classes.push('block');
        }

        return classes.join(' ');
    });

    protected readonly contentClasses = computed(() => {
        const classes: string[] = [];

        if (this.underline() && this.delete()) {
            classes.push('[text-decoration-line:underline_line-through] underline-offset-4');
        } else if (this.underline()) {
            classes.push('underline underline-offset-4');
        } else if (this.delete()) {
            classes.push('line-through');
        }

        const ell = this.ellipsis();
        if (ell === true || ell === 1) {
            classes.push('block min-w-0 overflow-hidden text-ellipsis whitespace-nowrap');
        } else if (typeof ell === 'number' && ell >= 2) {
            classes.push(
                'overflow-hidden [display:-webkit-box] [-webkit-box-orient:vertical]'
            );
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
