import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    booleanAttribute,
    computed,
    contentChild,
    input,
} from '@angular/core';

@Directive({ selector: '[piCardExtra]' })
export class PiCardExtraDirective {}

@Directive({ selector: '[piCardCover]' })
export class PiCardCoverDirective {}

@Directive({ selector: '[piCardFooter]' })
export class PiCardFooterDirective {}

@Component({
    selector: 'pi-card',
    templateUrl: './card.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class PiCard {
    readonly title = input<string>('');
    readonly extra = input<string>('');
    readonly bordered = input(true, { transform: booleanAttribute });
    readonly hoverable = input(false, { transform: booleanAttribute });
    readonly size = input<'md' | 'sm'>('md');

    protected readonly extraSlot = contentChild(PiCardExtraDirective);
    protected readonly coverSlot = contentChild(PiCardCoverDirective);
    protected readonly footerSlot = contentChild(PiCardFooterDirective);

    protected readonly hasHeader = computed(
        () => Boolean(this.title()) || Boolean(this.extra()) || Boolean(this.extraSlot())
    );
    protected readonly hasCover = computed(() => Boolean(this.coverSlot()));
    protected readonly hasFooter = computed(() => Boolean(this.footerSlot()));

    protected readonly cardClasses = computed(() => {
        const base = 'overflow-hidden rounded-pi-lg bg-pi-surface transition-all duration-150';
        const borderCls = this.bordered() ? 'border border-pi-border' : '';
        const hoverCls = this.hoverable()
            ? 'hover:border-pi-border-hover hover:shadow-md cursor-pointer'
            : '';
        return [base, borderCls, hoverCls].filter(Boolean).join(' ');
    });

    protected readonly headerClasses = computed(() =>
        this.size() === 'sm'
            ? 'flex items-center justify-between gap-3 border-b border-pi-border px-4 py-3'
            : 'flex items-center justify-between gap-3 border-b border-pi-border px-5 py-3.5'
    );

    protected readonly bodyClasses = computed(() =>
        this.size() === 'sm' ? 'p-4 text-[13px] text-pi-text-secondary' : 'p-5 text-sm text-pi-text-secondary'
    );

    protected readonly footerClasses = computed(() =>
        this.size() === 'sm'
            ? 'border-t border-pi-border bg-pi-bg-subtle px-4 py-2.5'
            : 'border-t border-pi-border bg-pi-bg-subtle px-5 py-3'
    );
}
