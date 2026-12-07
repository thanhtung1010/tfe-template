import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';

const THEME_STORAGE_KEY = 'pi-docs-theme';

@Injectable({
    providedIn: 'root',
})
export class ThemeService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);

    readonly isDark = signal(false);
    readonly themeIcon = computed(() => (this.isDark() ? 'sun' : 'moon'));
    readonly themeLabel = computed(() =>
        this.isDark() ? 'Switch to light mode' : 'Switch to dark mode'
    );

    constructor() {
        if (!isPlatformBrowser(this._platformId)) {
            return;
        }

        const mediaQuery =
            typeof window.matchMedia === 'function'
                ? window.matchMedia('(prefers-color-scheme: dark)')
                : null;

        const syncFromState = () => {
            let stored: string | null = null;
            try {
                stored = localStorage.getItem(THEME_STORAGE_KEY);
            } catch {
                stored = null;
            }

            const systemDark = mediaQuery?.matches ?? false;
            const resolvedDark = stored === 'dark' ? true : stored === 'light' ? false : systemDark;
            this.isDark.set(resolvedDark);
            this._applyDomScheme(stored, resolvedDark);
        };

        syncFromState();

        const onMediaChange = () => syncFromState();
        const onStorageChange = (event: StorageEvent) => {
            if (event.key === null || event.key === THEME_STORAGE_KEY) {
                syncFromState();
            }
        };

        mediaQuery?.addEventListener('change', onMediaChange);
        window.addEventListener('storage', onStorageChange);

        this._destroyRef.onDestroy(() => {
            mediaQuery?.removeEventListener('change', onMediaChange);
            window.removeEventListener('storage', onStorageChange);
        });
    }

    toggle(): void {
        if (!isPlatformBrowser(this._platformId)) {
            this.isDark.update((current) => !current);
            return;
        }

        const nextDark = !this.isDark();
        const systemDark =
            typeof window.matchMedia === 'function'
                ? window.matchMedia('(prefers-color-scheme: dark)').matches
                : false;

        const nextStored = nextDark === systemDark ? null : nextDark ? 'dark' : 'light';

        try {
            if (nextStored === null) {
                localStorage.removeItem(THEME_STORAGE_KEY);
            } else {
                localStorage.setItem(THEME_STORAGE_KEY, nextStored);
            }
        } catch {
            // Storage unavailable; apply in-memory override.
        }

        this.isDark.set(nextDark);
        this._applyDomScheme(nextStored, nextDark);
    }

    private _applyDomScheme(stored: string | null, resolvedDark: boolean): void {
        const root = this._document.documentElement;
        root.classList.toggle('dark', resolvedDark);
        root.classList.toggle('light', !resolvedDark && stored === 'light');

        const meta = this._document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
        if (meta) {
            meta.content = stored ?? 'light dark';
        }
    }
}
