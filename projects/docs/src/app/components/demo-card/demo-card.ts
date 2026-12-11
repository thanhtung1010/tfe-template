import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    signal,
} from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'docs-demo-card',
    imports: [ButtonComponent, IconComponent, TranslatePipe],
    templateUrl: './demo-card.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DemoCardComponent {
    private readonly _platformId = inject(PLATFORM_ID);

    readonly title = input.required<string>();
    readonly description = input<string>('');
    readonly htmlCode = input<string>('');
    readonly tsCode = input<string>('');
    readonly defaultExpanded = input(false, { transform: booleanAttribute });

    protected readonly showCode = signal(false);
    protected readonly activeTab = signal<'html' | 'ts'>('html');
    protected readonly copied = signal(false);

    constructor() {
        effect(() => {
            if (this.defaultExpanded()) {
                this.showCode.set(true);
            }
        });
    }

    protected readonly hasHtml = computed(() => this.htmlCode().trim().length > 0);
    protected readonly hasTs = computed(() => this.tsCode().trim().length > 0);
    protected readonly hasCode = computed(() => this.hasHtml() || this.hasTs());

    protected readonly displayedCode = computed(() => {
        if (this.activeTab() === 'ts' && this.hasTs()) {
            return this.tsCode().trim();
        }
        if (this.hasHtml()) {
            return this.htmlCode().trim();
        }
        return this.tsCode().trim();
    });

    protected readonly toggleCodeLabel = computed(() =>
        this.showCode() ? 'DEMO_CARD.HIDE_CODE' : 'DEMO_CARD.SHOW_CODE'
    );

    protected readonly copyIconName = computed(() => (this.copied() ? 'check' : 'copy'));
    protected readonly copyLabel = computed(() =>
        this.copied() ? 'DEMO_CARD.COPIED' : 'DEMO_CARD.COPY'
    );

    protected readonly htmlTabClasses = computed(() =>
        this.activeTab() === 'html'
            ? 'px-3 py-1.5 text-xs font-semibold border-b-2 border-pi-highlight text-pi-highlight cursor-pointer'
            : 'px-3 py-1.5 text-xs font-medium border-b-2 border-transparent text-pi-text-muted hover:text-pi-text cursor-pointer'
    );

    protected readonly tsTabClasses = computed(() =>
        this.activeTab() === 'ts'
            ? 'px-3 py-1.5 text-xs font-semibold border-b-2 border-pi-highlight text-pi-highlight cursor-pointer'
            : 'px-3 py-1.5 text-xs font-medium border-b-2 border-transparent text-pi-text-muted hover:text-pi-text cursor-pointer'
    );

    protected onToggleCode(): void {
        if (!this.showCode() && !this.hasHtml() && this.hasTs()) {
            this.activeTab.set('ts');
        }
        this.showCode.update((open) => !open);
    }

    protected onSelectHtml(): void {
        this.activeTab.set('html');
    }

    protected onSelectTs(): void {
        this.activeTab.set('ts');
    }

    protected async onCopyCode(): Promise<void> {
        if (!isPlatformBrowser(this._platformId)) return;

        const text = this.displayedCode();
        if (!text || !navigator.clipboard) return;

        try {
            await navigator.clipboard.writeText(text);
            this.copied.set(true);
            setTimeout(() => this.copied.set(false), 1800);
        } catch {
            // Clipboard permission declined; ignore silently.
        }
    }
}
