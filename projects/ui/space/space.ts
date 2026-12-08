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
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
};

const ALIGN_CLASSES: Record<PI_SPACE_ALIGN, string> = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    baseline: 'items-baseline',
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
            ? 'block h-px w-full bg-pi-border-strong'
            : 'inline-block h-3.5 w-px bg-pi-border-strong'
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
            isVertical ? 'flex w-full flex-col' : 'inline-flex flex-row',
            align ? ALIGN_CLASSES[align] : isVertical ? 'items-stretch' : 'items-center',
            this.wrap() ? 'flex-wrap' : 'flex-nowrap',
            typeof size === 'string' ? SIZE_GAP_CLASSES[size] : '',
        ]
            .filter(Boolean)
            .join(' ');
    });
}
