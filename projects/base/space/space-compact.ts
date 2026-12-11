import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';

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
        this.block() ? 'pi-space-compact pi-space-compact--block' : 'pi-space-compact'
    );
}
