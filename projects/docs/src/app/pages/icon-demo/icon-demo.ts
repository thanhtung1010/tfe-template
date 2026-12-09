import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    computed,
    inject,
    signal,
} from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { InputComponent } from 'pi/input';
import { IconComponent, IconService } from 'pi/icon';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

type ICON_CATEGORY =
    | 'All'
    | 'General'
    | 'Navigation'
    | 'Actions'
    | 'Status'
    | 'Layout'
    | 'Files'
    | 'System';

interface IIconCategoryPill {
    readonly key: ICON_CATEGORY;
    readonly classes: string;
}

interface IIconTileView {
    readonly name: string;
    readonly isCopied: boolean;
    readonly classes: string;
    readonly labelClasses: string;
}

const STARTER_SPRITE_ICONS: readonly string[] = [
    'home',
    'rocket',
    'heart',
    'star',
    'sun',
    'moon',
    'search',
    'code',
    'copy',
    'check',
    'layers',
    'sparkles',
    'user',
    'mail',
    'lock',
    'bell',
    'menu',
    'plus',
    'trash-2',
    'settings',
    'arrow-left',
    'arrow-right',
    'chevron-down',
    'chevron-right',
    'external-link',
    'pencil',
    'download',
    'upload',
    'share-2',
    'filter',
    'refresh-cw',
    'bookmark',
    'info',
    'check-circle',
    'alert-triangle',
    'alert-circle',
    'shield-check',
    'zap',
    'eye',
    'eye-off',
    'layout-grid',
    'sidebar',
    'table',
    'palette',
    'folder-open',
    'file-text',
    'calendar',
    'terminal',
];

const CATEGORY_LIST: readonly ICON_CATEGORY[] = [
    'All',
    'General',
    'Navigation',
    'Actions',
    'Status',
    'Layout',
    'Files',
    'System',
];

const CATEGORY_KEYWORDS: Record<Exclude<ICON_CATEGORY, 'All'>, readonly string[]> = {
    General: [
        'home',
        'rocket',
        'heart',
        'star',
        'sun',
        'moon',
        'sparkles',
        'user',
        'mail',
        'bell',
        'globe',
        'camera',
        'image',
    ],
    Navigation: [
        'arrow',
        'chevron',
        'menu',
        'compass',
        'map',
        'external-link',
        'corner',
        'move',
        'navigation',
    ],
    Actions: [
        'search',
        'copy',
        'check',
        'plus',
        'minus',
        'trash',
        'pencil',
        'edit',
        'download',
        'upload',
        'share',
        'filter',
        'refresh',
        'bookmark',
        'send',
    ],
    Status: [
        'info',
        'alert',
        'shield',
        'zap',
        'eye',
        'lock',
        'unlock',
        'loader',
        'badge',
        'circle-check',
        'circle-x',
    ],
    Layout: ['layout', 'grid', 'sidebar', 'panel', 'columns', 'rows', 'table', 'layers', 'palette'],
    Files: ['file', 'folder', 'archive', 'clipboard', 'book', 'calendar', 'note'],
    System: [
        'settings',
        'sliders',
        'terminal',
        'code',
        'cpu',
        'database',
        'server',
        'wifi',
        'cloud',
        'wrench',
    ],
};

@Component({
    selector: 'docs-icon-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        IconComponent,
        ButtonComponent,
        InputComponent,
    ],
    templateUrl: './icon-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconDemoPageComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _iconService = inject(IconService);

    protected readonly rotation = signal(45);
    protected readonly searchQuery = signal('');
    protected readonly activeCategory = signal<ICON_CATEGORY>('All');
    protected readonly visibleLimit = signal(48);
    protected readonly copiedIconName = signal<string>('rocket');
    protected readonly recentlyCopied = signal<string | null>(null);

    protected readonly allIcons = computed<readonly string[]>(() => {
        const loaded = this._iconService.spriteSymbols();
        if (loaded.length === 0) {
            return STARTER_SPRITE_ICONS;
        }
        const starterSet = new Set(STARTER_SPRITE_ICONS);
        const prioritized = STARTER_SPRITE_ICONS.filter((id) => loaded.includes(id));
        const rest = loaded.filter((id) => !starterSet.has(id));
        return [...prioritized, ...rest];
    });

    protected readonly totalIconCount = computed(() => {
        const loaded = this._iconService.spriteSymbols();
        return loaded.length > 0 ? loaded.length : 2538;
    });

    protected readonly filteredIcons = computed<readonly string[]>(() => {
        const query = this.searchQuery().trim().toLowerCase();
        const category = this.activeCategory();
        const source = this.allIcons();

        return source.filter((icon) => {
            if (query && !icon.toLowerCase().includes(query)) {
                return false;
            }
            if (category === 'All') {
                return true;
            }
            const keywords = CATEGORY_KEYWORDS[category];
            return keywords.some((kw) => icon.includes(kw));
        });
    });

    protected readonly displayedIcons = computed<readonly string[]>(() =>
        this.filteredIcons().slice(0, this.visibleLimit())
    );

    protected readonly displayedCount = computed(() => this.displayedIcons().length);
    protected readonly filteredCount = computed(() => this.filteredIcons().length);
    protected readonly hasMoreIcons = computed(
        () => this.displayedIcons().length < this.filteredIcons().length
    );

    protected readonly searchPlaceholder = computed(
        () => `Search ${this.totalIconCount().toLocaleString()} icons by name or keyword...`
    );

    protected readonly copiedSnippet = computed(
        () => `<pi-icon name="${this.copiedIconName()}" />`
    );

    protected readonly categoryPills = computed<readonly IIconCategoryPill[]>(() => {
        const current = this.activeCategory();
        return CATEGORY_LIST.map((key) => ({
            key,
            classes:
                key === current
                    ? 'inline-flex h-8 cursor-pointer items-center rounded-full border border-pi-sweet-border bg-pi-sweet px-3 text-xs font-semibold text-pi-on-sweet transition-colors'
                    : 'inline-flex h-8 cursor-pointer items-center rounded-full border border-pi-border bg-pi-surface px-3 text-xs font-medium text-pi-text-secondary transition-colors hover:bg-pi-surface-hover hover:text-pi-text',
        }));
    });

    protected readonly iconTiles = computed<readonly IIconTileView[]>(() => {
        const activeCopied = this.recentlyCopied();
        return this.displayedIcons().map((name) => {
            const isCopied = activeCopied === name;
            return {
                name,
                isCopied,
                classes: isCopied
                    ? 'group flex h-[76px] cursor-pointer flex-col items-center justify-center gap-2 rounded-pi-lg border border-pi-sweet-border bg-pi-sweet px-2 text-pi-on-sweet transition-all'
                    : 'group flex h-[76px] cursor-pointer flex-col items-center justify-center gap-2 rounded-pi-lg border border-pi-border bg-pi-surface px-2 text-pi-text-secondary transition-all hover:border-pi-border-hover hover:bg-pi-surface-hover hover:text-pi-highlight',
                labelClasses: isCopied
                    ? 'max-w-full truncate font-mono text-[10.5px] font-semibold text-pi-on-sweet'
                    : 'max-w-full truncate font-mono text-[10.5px] text-pi-text-muted group-hover:text-pi-highlight',
            };
        });
    });

    protected readonly inlineHtml = `<pi-icon name="star" [size]="28" class="text-pi-highlight" label="Featured" />
<pi-icon name="sparkles" [size]="28" [spin]="true" class="text-pi-warning" />
<pi-icon name="rocket" [size]="28" [rotate]="rotation()" class="text-pi-success" />`;

    protected readonly inlineTs = `// 1. Configure default sprite sheet in app.config.ts
providePiIcon({ spriteUrl: '/assets/svg/sprite.svg' });

// 2. Dynamically register custom icons or additional sprites (SSR-safe)
private readonly _iconService = inject(IconService);

async loadCustomIcons(): Promise<void> {
    await this._iconService.registerIcon('brand-logo', '/assets/svg/brand-logo.svg');
    await this._iconService.registerIcons({
        'custom-a': '/assets/svg/custom-a.svg',
        'custom-b': '/assets/svg/custom-b.svg',
    });
    await this._iconService.registerSprite('/assets/svg/extra-sprite.svg');
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'name',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Inline icon key or sprite symbol id.',
        },
        {
            name: 'src',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'External SVG URL resolved via baseUrl.',
        },
        {
            name: 'size',
            kind: 'input',
            type: 'number | string | undefined',
            defaultValue: "'1em'",
            description: 'Uniform width & height (px or CSS unit).',
        },
        {
            name: 'width / height',
            kind: 'input',
            type: 'number | string | undefined',
            defaultValue: 'undefined',
            description: 'Independent non-square dimensions.',
        },
        {
            name: 'color',
            kind: 'input',
            type: 'string',
            defaultValue: "'currentColor'",
            description: 'CSS color applied to host element.',
        },
        {
            name: 'spin',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Continuous rotation animation.',
        },
        {
            name: 'rotate',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'Static rotation angle in degrees.',
        },
        {
            name: 'label',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Accessible aria-label (sets role="img").',
        },
    ];

    protected onRotate(): void {
        this.rotation.update((deg) => (deg + 45) % 360);
    }

    protected onSelectCategory(category: ICON_CATEGORY): void {
        this.activeCategory.set(category);
        this.visibleLimit.set(48);
    }

    protected onLoadMoreIcons(): void {
        this.visibleLimit.update((limit) => limit + 96);
    }

    protected async onCopyIcon(iconName: string): Promise<void> {
        const snippet = `<pi-icon name="${iconName}" />`;
        this.copiedIconName.set(iconName);
        this.recentlyCopied.set(iconName);

        if (isPlatformBrowser(this._platformId) && navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(snippet);
            } catch {
                // Ignore clipboard denial.
            }
        }

        setTimeout(() => {
            if (this.recentlyCopied() === iconName) {
                this.recentlyCopied.set(null);
            }
        }, 1600);
    }
}
