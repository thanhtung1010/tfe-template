import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'pi-docs-theme';

@Injectable({
    providedIn: 'root',
})
export class ThemeService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);

    readonly isDark = signal(false);
    readonly themeIcon = computed(() => (this.isDark() ? 'sun' : 'moon'));
    readonly themeLabel = computed(() =>
        this.isDark() ? 'Switch to light mode' : 'Switch to dark mode'
    );

    constructor() {
        if (isPlatformBrowser(this._platformId)) {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            const prefersDark =
                saved === 'dark' ||
                (saved === null &&
                    typeof window.matchMedia === 'function' &&
                    window.matchMedia('(prefers-color-scheme: dark)').matches);
            this.isDark.set(prefersDark);
        }

        effect(() => {
            const dark = this.isDark();
            if (isPlatformBrowser(this._platformId)) {
                this._document.documentElement.classList.toggle('dark', dark);
                localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
            }
        });
    }

    toggle(): void {
        this.isDark.update((current) => !current);
    }
}
