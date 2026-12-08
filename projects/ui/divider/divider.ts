import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import {
    PI_DIVIDER_ORIENTATION,
    PI_DIVIDER_TYPE,
    PI_DIVIDER_VARIANT,
} from './divider.types';

const HORIZONTAL_VARIANT_CLASSES: Record<PI_DIVIDER_VARIANT, string> = {
    solid: 'border-t border-solid border-pi-border-strong',
    dashed: 'border-t border-dashed border-pi-border-strong',
    dotted: 'border-t-2 border-dotted border-pi-border-strong',
};

const VERTICAL_VARIANT_CLASSES: Record<PI_DIVIDER_VARIANT, string> = {
    solid: 'border-s border-solid border-pi-border-strong',
    dashed: 'border-s border-dashed border-pi-border-strong',
    dotted: 'border-s-2 border-dotted border-pi-border-strong',
};

@Component({
    selector: 'pi-divider',
    templateUrl: './divider.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        role: 'separator',
        '[attr.aria-orientation]': 'type()',
        '[class]': 'hostClasses()',
    },
})
export class DividerComponent {
    readonly type = input<PI_DIVIDER_TYPE>('horizontal');
    readonly variant = input<PI_DIVIDER_VARIANT>('solid');
    readonly orientation = input<PI_DIVIDER_ORIENTATION>('center');
    readonly text = input<string | undefined>(undefined);
    readonly plain = input(false, { transform: booleanAttribute });
    readonly dashed = input(false, { transform: booleanAttribute });

    protected readonly isVertical = computed(() => this.type() === 'vertical');

    protected readonly resolvedVariant = computed<PI_DIVIDER_VARIANT>(() => {
        const current = this.variant();
        if (current !== 'solid') {
            return current;
        }
        return this.dashed() ? 'dashed' : 'solid';
    });

    protected readonly hasText = computed(() => {
        const label = this.text();
        return label !== undefined && label.length > 0;
    });

    protected readonly hostClasses = computed(() =>
        this.isVertical() ? 'inline-flex items-center align-middle' : 'block w-full'
    );

    protected readonly horizontalRuleClasses = computed(
        () => `block w-full ${HORIZONTAL_VARIANT_CLASSES[this.resolvedVariant()]}`
    );

    protected readonly verticalRuleClasses = computed(
        () => `inline-block h-3.5 w-0 shrink-0 ${VERTICAL_VARIANT_CLASSES[this.resolvedVariant()]}`
    );

    protected readonly leadingLineClasses = computed(() => {
        const stroke = HORIZONTAL_VARIANT_CLASSES[this.resolvedVariant()];
        return this.orientation() === 'left' ? `w-12 shrink-0 ${stroke}` : `flex-1 ${stroke}`;
    });

    protected readonly trailingLineClasses = computed(() => {
        const stroke = HORIZONTAL_VARIANT_CLASSES[this.resolvedVariant()];
        return this.orientation() === 'right' ? `w-12 shrink-0 ${stroke}` : `flex-1 ${stroke}`;
    });

    protected readonly labelClasses = computed(() =>
        this.plain()
            ? 'shrink-0 text-[13px] font-normal text-pi-text-secondary'
            : 'shrink-0 text-[13.5px] font-semibold text-pi-text'
    );
}
