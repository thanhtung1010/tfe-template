import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
} from '@angular/core';
import { ButtonComponent } from 'pi/button';

@Component({
    selector: 'pi-page-header',
    imports: [ButtonComponent],
    templateUrl: './page-header.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PageHeaderComponent {

    readonly title = input<string>('');
    readonly subTitle = input<string>('');
    readonly showBack = input(false, { transform: booleanAttribute });
    readonly backAriaLabel = input<string>('Go back');
    readonly bordered = input(true, { transform: booleanAttribute });

    readonly backClick = output<void>();

    protected readonly containerClasses = computed(() => {
        const base = 'w-full rounded-pi-lg bg-pi-surface px-5 py-4';
        return this.bordered() ? `${base} border border-pi-border` : base;
    });

    protected onBackClick(): void {
        this.backClick.emit();
    }
}

export { PageHeaderComponent as PiPageHeader };
