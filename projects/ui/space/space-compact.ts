import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';

const COMPACT_JOIN_CLASSES = [
    'items-stretch align-middle',
    '[&>pi-input]:flex-1 [&>pi-input]:min-w-0',
    '[&>*:not(:first-child)]:rounded-s-none',
    '[&>*:not(:last-child)]:rounded-e-none',
    '[&>*:not(:first-child)]:-ms-px',
    '[&>*:not(:first-child)_div]:rounded-s-none',
    '[&>*:not(:last-child)_div]:rounded-e-none',
    '[&>*:hover]:relative [&>*:hover]:z-[5]',
    '[&>*:focus-within]:relative [&>*:focus-within]:z-10',
].join(' ');

@Component({
    selector: 'pi-space-compact',
    templateUrl: './space-compact.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class SpaceCompactComponent {
    readonly block = input(false, { transform: booleanAttribute });

    protected readonly hostClasses = computed(() =>
        this.block()
            ? `flex w-full ${COMPACT_JOIN_CLASSES}`
            : `inline-flex ${COMPACT_JOIN_CLASSES}`
    );
}
