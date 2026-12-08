import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { PI_ICON_CHECK, PI_ICON_CLOSE, SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import { PI_TAG_APPEARANCE, PI_TAG_SIZE, PI_TAG_VARIANT } from './tag.types';

const SUBTLE_VARIANT_CLASSES: Record<PI_TAG_VARIANT, string> = {
    default: 'bg-pi-bg-subtle text-pi-text-secondary border-transparent',
    primary: 'bg-pi-primary-subtle text-pi-on-sweet border-transparent',
    success: 'bg-pi-success-bg text-pi-success-text border-transparent',
    warning: 'bg-pi-warning-bg text-pi-warning-text border-transparent',
    error: 'bg-pi-error-bg text-pi-error-text border-transparent',
    info: 'bg-pi-info-bg text-pi-info-text border-transparent',
};

const BORDERED_VARIANT_CLASSES: Record<PI_TAG_VARIANT, string> = {
    default: 'bg-pi-bg-subtle text-pi-text-secondary border-pi-border-strong',
    primary: 'bg-pi-primary-subtle text-pi-on-sweet border-pi-sweet-border',
    success: 'bg-pi-success-bg text-pi-success-text border-pi-success-border',
    warning: 'bg-pi-warning-bg text-pi-warning-text border-pi-warning-border',
    error: 'bg-pi-error-bg text-pi-error-text border-pi-error-border',
    info: 'bg-pi-info-bg text-pi-info-text border-pi-info-border',
};

const SIZE_CLASSES: Record<PI_TAG_SIZE, string> = {
    sm: 'h-6 px-2 text-xs gap-1',
    md: 'h-7 px-2.5 text-[13px] gap-1.5',
};

@Component({
    selector: 'pi-tag',
    imports: [SvgLoaderComponent],
    templateUrl: './tag.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class TagComponent {
    private readonly _svgService = inject(SvgLoaderService);

    readonly variant = input<PI_TAG_VARIANT>('default');
    readonly appearance = input<PI_TAG_APPEARANCE>('subtle');
    readonly bordered = input(false, { transform: booleanAttribute });
    readonly size = input<PI_TAG_SIZE>('md');
    readonly icon = input<string | undefined>(undefined);
    readonly closable = input(false, { transform: booleanAttribute });
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });

    readonly checked = model<boolean>(false);
    readonly closed = output<void>();

    protected readonly visible = signal(true);

    protected readonly hostClasses = computed(() =>
        this.visible() ? 'inline-flex align-middle' : 'hidden'
    );

    protected readonly iconSize = computed(() => (this.size() === 'sm' ? 12 : 14));

    protected readonly tagClasses = computed(() => {
        const isBordered = this.bordered() || this.appearance() === 'bordered';
        const isDisabled = this.disabled();
        const isCheckable = this.checkable();
        const isChecked = this.checked();

        let toneClasses: string;
        if (isDisabled) {
            toneClasses = 'bg-pi-bg-disabled text-pi-text-disabled border-pi-border cursor-not-allowed opacity-70';
        } else if (isCheckable) {
            toneClasses = isChecked
                ? 'bg-pi-primary text-pi-primary-fg border-pi-primary cursor-pointer'
                : 'bg-pi-surface text-pi-text-secondary border-pi-border hover:border-pi-border-hover cursor-pointer';
        } else {
            toneClasses = isBordered
                ? BORDERED_VARIANT_CLASSES[this.variant()]
                : SUBTLE_VARIANT_CLASSES[this.variant()];
        }

        return [
            'inline-flex items-center justify-center rounded-pi-sm border font-medium leading-none transition-colors select-none',
            SIZE_CLASSES[this.size()],
            toneClasses,
        ].join(' ');
    });

    constructor() {
        this._svgService.registerIcons({
            'pi-close': PI_ICON_CLOSE,
            'pi-check': PI_ICON_CHECK,
        });
    }

    protected onTagClick(): void {
        if (this.disabled() || !this.checkable()) {
            return;
        }
        this.checked.update((prev) => !prev);
    }

    protected onClose(event: Event): void {
        event.stopPropagation();
        if (this.disabled()) {
            return;
        }
        this.visible.set(false);
        this.closed.emit();
    }
}

export { TagComponent as PiTag };
