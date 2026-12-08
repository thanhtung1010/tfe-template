import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
} from '@angular/core';
import { PI_ICON_ARROW_LEFT, SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';

@Component({
    selector: 'pi-page-header',
    imports: [SvgLoaderComponent],
    templateUrl: './page-header.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PageHeaderComponent {
    private readonly _svgService = inject(SvgLoaderService);

    readonly title = input<string>('');
    readonly subTitle = input<string>('');
    readonly showBack = input(false, { transform: booleanAttribute });
    readonly backAriaLabel = input<string>('Go back');
    readonly bordered = input(true, { transform: booleanAttribute });

    readonly backClick = output<void>();

    constructor() {
        this._svgService.registerIcons({
            'pi-arrow-left': PI_ICON_ARROW_LEFT,
        });
    }

    protected readonly containerClasses = computed(() => {
        const base = 'w-full rounded-pi-lg bg-pi-surface px-5 py-4';
        return this.bordered() ? `${base} border border-pi-border` : base;
    });

    protected onBackClick(): void {
        this.backClick.emit();
    }
}

export { PageHeaderComponent as PiPageHeader };
