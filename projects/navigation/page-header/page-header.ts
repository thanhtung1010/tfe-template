import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
} from '@angular/core';
import { ButtonComponent } from '@pi/base/button';

@Component({
    selector: 'pi-page-header',
    imports: [ButtonComponent],
    templateUrl: './page-header.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-page-header-host',
    },
})
export class PageHeaderComponent {

    readonly title = input<string>('');
    readonly subTitle = input<string>('');
    readonly showBack = input(false, { transform: booleanAttribute });
    readonly backAriaLabel = input<string>('Go back');
    readonly bordered = input(true, { transform: booleanAttribute });

    readonly backClick = output<void>();

    protected readonly containerClasses = computed(() =>
        this.bordered() ? 'pi-page-header pi-page-header--bordered' : 'pi-page-header'
    );

    protected onBackClick(): void {
        this.backClick.emit();
    }
}

export { PageHeaderComponent as PiPageHeader };
