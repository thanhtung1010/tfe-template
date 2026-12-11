import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type DocsLanguage = 'en' | 'vi';

const LANG_STORAGE_KEY = 'pi-docs-lang';

@Injectable({
    providedIn: 'root',
})
export class LanguageService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _translate = inject(TranslateService);

    readonly lang = signal<DocsLanguage>('en');
    readonly isEnglish = computed(() => this.lang() === 'en');
    readonly isVietnamese = computed(() => this.lang() === 'vi');
    readonly nextLangLabel = computed(() => (this.lang() === 'en' ? 'VI' : 'EN'));

    constructor() {
        let initial: DocsLanguage = 'en';

        if (isPlatformBrowser(this._platformId)) {
            try {
                const stored = localStorage.getItem(LANG_STORAGE_KEY);
                if (stored === 'en' || stored === 'vi') {
                    initial = stored;
                }
            } catch {
                // Storage unavailable; default to 'en'.
            }
        }

        this.setLanguage(initial);
    }

    setLanguage(lang: DocsLanguage): void {
        this.lang.set(lang);
        this._translate.use(lang);

        if (!isPlatformBrowser(this._platformId)) {
            return;
        }

        this._document.documentElement.lang = lang;

        try {
            localStorage.setItem(LANG_STORAGE_KEY, lang);
        } catch {
            // Storage unavailable; apply in-memory only.
        }
    }

    toggle(): void {
        this.setLanguage(this.lang() === 'en' ? 'vi' : 'en');
    }
}
