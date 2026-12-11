import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import {
    PI_BUTTON_ICON_POSITION,
    PI_BUTTON_SHAPE,
    PI_BUTTON_SIZE,
    PI_BUTTON_VARIANT,
} from './button.types';

@Component({
    selector: 'button[pi-button], a[pi-button]',
    imports: [IconComponent],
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
        this.loading() ? 'loader-circle' : this.icon()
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
        const classes = [
            'pi-button',
            `pi-button--${this.variant()}`,
            `pi-button--${this.size()}`,
            `pi-button--shape-${this.shape()}`,
        ];

        if (this.block()) classes.push('pi-button--block');
        if (this.danger()) classes.push('pi-button--danger');
        if (this.ghost()) classes.push('pi-button--ghost');
        if (this.disabled()) classes.push('pi-button--disabled');
        if (this.loading()) classes.push('pi-button--loading');

        return classes.join(' ');
    });

    protected onHostClick(event: Event): void {
        if (this.isDisabled()) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }
}
