import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    TemplateRef,
    booleanAttribute,
    computed,
    contentChildren,
    inject,
    input,
} from '@angular/core';
import {
    PI_SPACE_ALIGN,
    PI_SPACE_DIRECTION,
    PI_SPACE_PRESET_SIZE,
    PI_SPACE_SIZE,
    PI_SPACE_SPLIT,
} from './space.types';

const SIZE_GAP_CLASSES: Record<PI_SPACE_PRESET_SIZE, string> = {
    sm: 'pi-space--gap-sm',
    md: 'pi-space--gap-md',
    lg: 'pi-space--gap-lg',
};

const ALIGN_CLASSES: Record<PI_SPACE_ALIGN, string> = {
    start: 'pi-space--align-start',
    center: 'pi-space--align-center',
    end: 'pi-space--align-end',
    baseline: 'pi-space--align-baseline',
};

@Directive({
    selector: 'ng-template[piSpaceItem]',
})
export class SpaceItemDirective {
    readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
}

@Component({
    selector: 'pi-space',
    imports: [NgTemplateOutlet],
    templateUrl: './space.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
        '[style.gap.px]': 'customGapPx()',
    },
})
export class SpaceComponent {
    readonly direction = input<PI_SPACE_DIRECTION>('horizontal');
    readonly size = input<PI_SPACE_SIZE>('sm');
    readonly align = input<PI_SPACE_ALIGN | undefined>(undefined);
    readonly wrap = input(false, { transform: booleanAttribute });
    readonly split = input<PI_SPACE_SPLIT | undefined>(undefined);

    protected readonly items = contentChildren(SpaceItemDirective);
    protected readonly hasItems = computed(() => this.items().length > 0);

    protected readonly hasSplit = computed(() => {
        const value = this.split();
        return value !== undefined && value !== '';
    });

    protected readonly splitTemplate = computed<TemplateRef<unknown> | null>(() => {
        const value = this.split();
        return value instanceof TemplateRef ? value : null;
    });

    protected readonly isPipeSplit = computed(() => {
        const value = this.split();
        return typeof value === 'string' && value.trim() === '|';
    });

    protected readonly splitText = computed<string | null>(() => {
        const value = this.split();
        return typeof value === 'string' ? value : null;
    });

    protected readonly pipeSeparatorClasses = computed(() =>
        this.direction() === 'vertical'
            ? 'pi-space-separator pi-space-separator--vertical'
            : 'pi-space-separator pi-space-separator--horizontal'
    );

    protected readonly customGapPx = computed<number | null>(() => {
        const value = this.size();
        return typeof value === 'number' ? value : null;
    });

    protected readonly hostClasses = computed(() => {
        const isVertical = this.direction() === 'vertical';
        const align = this.align();
        const size = this.size();

        return [
            'pi-space',
            isVertical ? 'pi-space--vertical' : 'pi-space--horizontal',
            align ? ALIGN_CLASSES[align] : isVertical ? 'pi-space--align-stretch' : 'pi-space--align-center',
            this.wrap() ? 'pi-space--wrap' : 'pi-space--nowrap',
            typeof size === 'string' ? SIZE_GAP_CLASSES[size] : '',
        ]
            .filter(Boolean)
            .join(' ');
    });
}
