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
import { IconComponent } from '@pi/base/icon';

@Component({
    selector: 'pi-breadcrumb-item',
    imports: [RouterLink, IconComponent],
    templateUrl: './breadcrumb-item.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-breadcrumb-item-host',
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
        if (this.active()) {
            return 'pi-breadcrumb-item pi-breadcrumb-item--active';
        }
        if (this.disabled()) {
            return 'pi-breadcrumb-item pi-breadcrumb-item--disabled';
        }
        return 'pi-breadcrumb-item';
    });

    protected readonly iconClasses = computed(() =>
        this.active() ? 'pi-breadcrumb-item-icon pi-breadcrumb-item-icon--active' : 'pi-breadcrumb-item-icon'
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
