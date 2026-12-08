import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
    selector: 'pi-header',
    templateUrl: './header.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'flex shrink-0 items-center border-b border-pi-border bg-pi-surface px-6 text-pi-text',
        '[style.height]': 'resolvedHeight()',
    },
})
export class HeaderComponent {
    readonly height = input<number | string>(56);

    protected readonly resolvedHeight = computed(() => {
        const raw = this.height();
        return typeof raw === 'number' ? `${raw}px` : raw;
    });
}
