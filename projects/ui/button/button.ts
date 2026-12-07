import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';
import { PI_ICON_SPINNER, SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import {
    PI_BUTTON_ICON_POSITION,
    PI_BUTTON_SHAPE,
    PI_BUTTON_SIZE,
    PI_BUTTON_VARIANT,
} from './button.types';

const SIZE_CLASSES: Record<PI_BUTTON_SIZE, string> = {
    sm: 'h-8 px-3 text-[13px] gap-1.5',
    md: 'h-9 px-4 text-[13.5px] gap-2',
    lg: 'h-10 px-5 text-[14.5px] gap-2',
};

const CIRCLE_SIZE_CLASSES: Record<PI_BUTTON_SIZE, string> = {
    sm: 'size-8 p-0 text-[13px]',
    md: 'size-9 p-0 text-[13.5px]',
    lg: 'size-10 p-0 text-[14.5px]',
};

@Component({
    selector: 'button[pi-button], a[pi-button]',
    imports: [SvgLoaderComponent],
    templateUrl: './button.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
        '[attr.disabled]': 'nativeDisabledAttr()',
        '[attr.aria-disabled]': 'ariaDisabledAttr()',
        '[attr.aria-busy]': 'ariaBusyAttr()',
        '[attr.tabindex]': 'anchorTabIndex()',
        '(click)': 'onHostClick($event)',
    },
})
export class ButtonComponent {
    private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly _svgService = inject(SvgLoaderService);
    private readonly _isAnchor = this._elementRef.nativeElement.tagName.toLowerCase() === 'a';

    readonly variant = input<PI_BUTTON_VARIANT>('default');
    readonly size = input<PI_BUTTON_SIZE>('md');
    readonly shape = input<PI_BUTTON_SHAPE>('default');
    readonly danger = input(false, { transform: booleanAttribute });
    readonly ghost = input(false, { transform: booleanAttribute });
    readonly block = input(false, { transform: booleanAttribute });
    readonly loading = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly icon = input<string | undefined>(undefined);
    readonly iconPosition = input<PI_BUTTON_ICON_POSITION>('start');

    constructor() {
        this._svgService.registerIcon('pi-spinner', PI_ICON_SPINNER);
    }

    protected readonly isDisabled = computed(() => this.disabled() || this.loading());

    protected readonly nativeDisabledAttr = computed(() =>
        !this._isAnchor && this.isDisabled() ? '' : null
    );

    protected readonly ariaDisabledAttr = computed(() =>
        this.isDisabled() ? 'true' : null
    );

    protected readonly ariaBusyAttr = computed(() =>
        this.loading() ? 'true' : null
    );

    protected readonly anchorTabIndex = computed(() =>
        this._isAnchor && this.isDisabled() ? -1 : null
    );

    protected readonly activeIcon = computed(() =>
        this.loading() ? 'pi-spinner' : this.icon()
    );

    protected readonly showStartIcon = computed(
        () => !!this.activeIcon() && (this.loading() || this.iconPosition() === 'start')
    );

    protected readonly showEndIcon = computed(
        () => !this.loading() && !!this.icon() && this.iconPosition() === 'end'
    );

    protected readonly iconSize = computed(() => {
        const size = this.size();
        if (size === 'sm') return 14;
        if (size === 'lg') return 16;
        return 15;
    });

    protected readonly hostClasses = computed(() => {
        const base = [
            'inline-flex items-center justify-center font-semibold select-none no-underline',
            'border transition-colors duration-150 align-middle whitespace-nowrap',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pi-primary',
        ];

        const shape = this.shape();
        if (this.block()) {
            base.push('w-full');
        } else if (shape === 'circle') {
            base.push('shrink-0');
        } else {
            base.push('w-fit');
        }

        if (this.disabled()) {
            base.push('cursor-not-allowed');
        } else if (this.loading()) {
            base.push('cursor-wait opacity-85');
        } else {
            base.push('cursor-pointer active:translate-y-[0.5px]');
        }

        const size = this.size();
        if (shape === 'circle') {
            base.push('rounded-full', CIRCLE_SIZE_CLASSES[size]);
        } else if (shape === 'round') {
            base.push('rounded-full', SIZE_CLASSES[size]);
        } else {
            base.push('rounded-pi-md', SIZE_CLASSES[size]);
        }

        base.push(this._resolveVariantClasses());
        return base.join(' ');
    });

    protected onHostClick(event: Event): void {
        if (this.isDisabled()) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }

    private _resolveVariantClasses(): string {
        const variant = this.variant();
        const danger = this.danger();
        const ghost = this.ghost();
        const hardDisabled = this.disabled();
        const interactive = !this.isDisabled();

        if (hardDisabled) {
            if (variant === 'text' || variant === 'link') {
                return 'bg-transparent border-transparent text-pi-text-disabled';
            }
            return 'bg-pi-bg-disabled border-pi-border text-pi-text-disabled';
        }

        if (variant === 'primary') {
            if (ghost) {
                return danger
                    ? 'bg-transparent border-pi-error text-pi-error hover:border-pi-error-hover hover:text-pi-error-hover'
                    : 'bg-transparent border-pi-primary text-pi-highlight hover:bg-pi-sweet hover:border-pi-primary-hover';
            }
            if (danger) {
                return interactive
                    ? 'bg-pi-error border-pi-error text-pi-primary-fg hover:bg-pi-error-hover hover:border-pi-error-hover active:bg-pi-error-active'
                    : 'bg-pi-error border-pi-error text-pi-primary-fg';
            }
            return interactive
                ? 'bg-pi-primary border-pi-primary text-pi-primary-fg hover:bg-pi-primary-hover hover:border-pi-primary-hover active:bg-pi-primary-active'
                : 'bg-pi-primary border-pi-primary text-pi-primary-fg';
        }

        if (variant === 'dashed') {
            if (danger) {
                return 'bg-pi-surface border-dashed border-pi-error text-pi-error hover:bg-pi-error-bg hover:border-pi-error-hover';
            }
            return ghost
                ? 'bg-transparent border-dashed border-pi-border-strong text-pi-text hover:border-pi-border-hover hover:text-pi-highlight'
                : 'bg-pi-surface border-dashed border-pi-border-strong text-pi-text hover:border-pi-border-hover hover:text-pi-highlight';
        }

        if (variant === 'text') {
            if (danger) {
                return 'bg-transparent border-transparent text-pi-error hover:bg-pi-error-bg';
            }
            return 'bg-transparent border-transparent text-pi-text hover:bg-pi-surface-hover';
        }

        if (variant === 'link') {
            if (danger) {
                return 'bg-transparent border-transparent text-pi-error hover:text-pi-error-hover';
            }
            return 'bg-transparent border-transparent text-pi-highlight hover:text-pi-primary-hover';
        }

        // default
        if (ghost) {
            return danger
                ? 'bg-transparent border-pi-error text-pi-error hover:bg-pi-error-bg'
                : 'bg-transparent border-pi-border-strong text-pi-text hover:border-pi-border-hover hover:text-pi-highlight';
        }
        if (danger) {
            return 'bg-pi-surface border-pi-error text-pi-error hover:bg-pi-error-bg hover:border-pi-error-hover';
        }
        return 'bg-pi-surface border-pi-border-strong text-pi-text hover:bg-pi-surface-hover hover:border-pi-border-hover hover:text-pi-highlight';
    }
}
