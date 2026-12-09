import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from 'pi/icon';

@Component({
    selector: 'pi-breadcrumb-item',
    imports: [RouterLink, IconComponent],
    templateUrl: './breadcrumb-item.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-flex items-center',
    },
})
export class BreadcrumbItemComponent {

    readonly label = input<string>('');
    readonly href = input<string | undefined>(undefined);
    readonly routerLink = input<string | readonly unknown[] | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly active = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });

    readonly itemClick = output<MouseEvent>();

    protected readonly hasRouterLink = computed(() => this.routerLink() !== undefined && !this.active() && !this.disabled());
    protected readonly hasHref = computed(() => this.href() !== undefined && !this.hasRouterLink() && !this.active() && !this.disabled());

    protected readonly itemClasses = computed(() => {
        const base = 'inline-flex items-center gap-1.5 rounded-pi-sm px-1.5 py-0.5 text-sm transition-colors';
        if (this.active()) {
            return `${base} bg-pi-bg-subtle font-semibold text-pi-text`;
        }
        if (this.disabled()) {
            return `${base} cursor-not-allowed text-pi-text-disabled`;
        }
        return `${base} text-pi-text-muted hover:bg-pi-bg-subtle hover:text-pi-text`;
    });

    protected readonly iconClasses = computed(() =>
        this.active() ? 'shrink-0 text-pi-primary' : 'shrink-0 text-pi-text-muted'
    );

    protected onClick(event: MouseEvent): void {
        if (this.disabled()) {
            event.preventDefault();
            return;
        }
        this.itemClick.emit(event);
    }
}

export { BreadcrumbItemComponent as PiBreadcrumbItem };
