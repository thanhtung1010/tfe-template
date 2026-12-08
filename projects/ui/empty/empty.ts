import {
    ChangeDetectionStrategy,
    Component,
    Directive,
    computed,
    contentChild,
    inject,
    input,
} from '@angular/core';
import { SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import { PI_EMPTY_VARIANT } from './empty.types';

const PI_ICON_INBOX =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>';

@Directive({
    selector: '[piEmptyIcon]',
})
export class EmptyIconDirective {}

@Component({
    selector: 'pi-empty',
    imports: [SvgLoaderComponent],
    templateUrl: './empty.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class EmptyComponent {
    private readonly _svgService = inject(SvgLoaderService);

    readonly variant = input<PI_EMPTY_VARIANT>('default');
    readonly title = input<string>('No data');
    readonly description = input<string>('');
    readonly icon = input<string>('pi-inbox');

    protected readonly customIcon = contentChild(EmptyIconDirective);

    protected readonly hasCustomIcon = computed(() => this.customIcon() !== undefined);

    protected readonly isCompact = computed(() => this.variant() === 'compact');

    protected readonly iconSize = computed(() => (this.isCompact() ? 20 : 26));

    protected readonly containerClasses = computed(() =>
        [
            'flex flex-col items-center justify-center text-center',
            this.isCompact() ? 'gap-2 px-4 py-5' : 'gap-3 px-6 py-8',
        ].join(' ')
    );

    protected readonly iconWrapperClasses = computed(() =>
        [
            'inline-flex shrink-0 items-center justify-center rounded-full border border-pi-border bg-pi-bg-subtle text-pi-text-muted',
            this.isCompact() ? 'size-10' : 'size-14',
        ].join(' ')
    );

    protected readonly titleClasses = computed(() =>
        this.isCompact()
            ? 'text-sm font-semibold text-pi-text'
            : 'text-[15px] font-semibold text-pi-text'
    );

    protected readonly descriptionClasses = computed(() =>
        this.isCompact()
            ? 'max-w-xs text-xs text-pi-text-muted'
            : 'max-w-sm text-sm text-pi-text-muted'
    );

    constructor() {
        this._svgService.registerIcons({
            'pi-inbox': PI_ICON_INBOX,
        });
    }
}

export { EmptyComponent as PiEmpty };
