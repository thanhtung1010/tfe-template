import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    numberAttribute,
    signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { IconService } from './icon.service';

@Component({
    selector: 'pi-icon',
    templateUrl: './icon.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
        '[style.width]': 'resolvedWidth()',
        '[style.height]': 'resolvedHeight()',
        '[style.color]': 'color()',
        '[attr.role]': 'ariaRole()',
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.aria-hidden]': 'ariaHidden()',
    },
})
export class IconComponent {
    private readonly _iconService = inject(IconService);
    private readonly _sanitizer = inject(DomSanitizer);

    readonly name = input<string | undefined>(undefined);
    readonly src = input<string | undefined>(undefined);
    readonly size = input<number | string | undefined>(undefined);
    readonly width = input<number | string | undefined>(undefined);
    readonly height = input<number | string | undefined>(undefined);
    readonly color = input<string>('currentColor');
    readonly viewBox = input<string>('');
    readonly spin = input(false, { transform: booleanAttribute });
    readonly rotate = input<number | undefined, number | string | undefined>(undefined, {
        transform: (value) => (value === undefined || value === '' ? undefined : numberAttribute(value)),
    });
    readonly label = input<string | undefined>(undefined);

    private readonly _fetchedSvg = signal<string>('');

    constructor() {
        effect((onCleanup) => {
            const rawSrc = this.src();
            if (!rawSrc) {
                this._fetchedSvg.set('');
                return;
            }

            const resolvedUrl = this._iconService.resolveUrl(rawSrc);
            const sub = this._iconService.getSvg(resolvedUrl).subscribe((svg) => {
                this._fetchedSvg.set(svg);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly hostClasses = computed(() =>
        this.spin()
            ? 'inline-flex shrink-0 items-center justify-center leading-none align-middle animate-spin'
            : 'inline-flex shrink-0 items-center justify-center leading-none align-middle'
    );

    protected readonly resolvedWidth = computed(() => {
        const size = this.size();
        if (size !== undefined && size !== '') {
            return this._toCssSize(size);
        }
        const width = this.width();
        if (width !== undefined && width !== '') {
            return this._toCssSize(width);
        }
        const height = this.height();
        if (height !== undefined && height !== '') {
            return 'auto';
        }
        return this._toCssSize(this._iconService.defaultSize);
    });

    protected readonly resolvedHeight = computed(() => {
        const size = this.size();
        if (size !== undefined && size !== '') {
            return this._toCssSize(size);
        }
        const height = this.height();
        if (height !== undefined && height !== '') {
            return this._toCssSize(height);
        }
        const width = this.width();
        if (width !== undefined && width !== '') {
            return 'auto';
        }
        return this._toCssSize(this._iconService.defaultSize);
    });

    protected readonly transformStyle = computed(() => {
        const deg = this.rotate();
        return deg !== undefined && !Number.isNaN(deg) ? `rotate(${deg}deg)` : null;
    });

    protected readonly resolvedViewBox = computed(() => this.viewBox() || null);

    protected readonly ariaRole = computed(() => (this.label() ? 'img' : null));

    protected readonly ariaLabel = computed(() => this.label() || null);

    protected readonly ariaHidden = computed(() => (this.label() ? null : 'true'));

    protected readonly inlineHtml = computed<SafeHtml | null>(() => {
        if (!this.src()) {
            return null;
        }
        const fetched = this._fetchedSvg();
        return fetched ? this._sanitizer.bypassSecurityTrustHtml(fetched) : null;
    });

    protected readonly symbolHref = computed<string | null>(() => {
        if (this.src()) {
            return null;
        }
        const iconName = this.name();
        return iconName ? `#${this._iconService.resolveSymbolId(iconName)}` : null;
    });

    private _toCssSize(value: number | string): string {
        return typeof value === 'number' ? `${value}px` : value;
    }
}
