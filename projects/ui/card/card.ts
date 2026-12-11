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
        class: 'pi-card-host',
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
        const classes = ['pi-card', `pi-card--${this.size()}`];
        if (this.bordered()) classes.push('pi-card--bordered');
        if (this.hoverable()) classes.push('pi-card--hoverable');
        return classes.join(' ');
    });

    protected readonly headerClasses = computed(() => 'pi-card-header');

    protected readonly bodyClasses = computed(() => 'pi-card-body');

    protected readonly footerClasses = computed(() => 'pi-card-footer');
}
