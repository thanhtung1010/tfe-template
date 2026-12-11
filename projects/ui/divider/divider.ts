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
        this.isVertical() ? 'pi-divider pi-divider--vertical' : 'pi-divider pi-divider--horizontal'
    );

    protected readonly horizontalRuleClasses = computed(
        () => `pi-divider-rule pi-divider-rule--${this.resolvedVariant()}`
    );

    protected readonly verticalRuleClasses = computed(
        () => `pi-divider-rule-vertical pi-divider-rule--${this.resolvedVariant()}`
    );

    protected readonly leadingLineClasses = computed(() => {
        const variant = `pi-divider-line pi-divider-rule--${this.resolvedVariant()}`;
        return this.orientation() === 'left' ? `${variant} pi-divider-line--short` : `${variant} pi-divider-line--flex`;
    });

    protected readonly trailingLineClasses = computed(() => {
        const variant = `pi-divider-line pi-divider-rule--${this.resolvedVariant()}`;
        return this.orientation() === 'right' ? `${variant} pi-divider-line--short` : `${variant} pi-divider-line--flex`;
    });

    protected readonly labelClasses = computed(() =>
        this.plain() ? 'pi-divider-label pi-divider-label--plain' : 'pi-divider-label'
    );
}
