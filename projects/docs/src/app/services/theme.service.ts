import { Injectable, computed, inject } from '@angular/core';
import { PiThemeService } from 'pi';

@Injectable({
    providedIn: 'root',
})
export class ThemeService {
    private readonly _piTheme = inject(PiThemeService);

    readonly isDark = this._piTheme.isDark;
    readonly themeIcon = computed(() => (this.isDark() ? 'sun' : 'moon'));
    readonly themeLabel = computed(() =>
        this.isDark() ? 'Switch to light mode' : 'Switch to dark mode'
    );

    toggle(): void {
        this._piTheme.toggle();
    }
}
