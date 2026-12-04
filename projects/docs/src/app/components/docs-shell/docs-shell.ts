import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonComponent } from 'pi/button';
import { SvgLoaderComponent } from 'pi/svg-loader';
import { DOCS_NAV_CATEGORIES } from '../../data/nav';
import { ThemeService } from '../../services/theme.service';

@Component({
    selector: 'docs-shell',
    imports: [RouterOutlet, RouterLink, RouterLinkActive, ButtonComponent, SvgLoaderComponent],
    templateUrl: './docs-shell.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsShellComponent {
    protected readonly themeService = inject(ThemeService);
    protected readonly categories = DOCS_NAV_CATEGORIES;
    protected readonly mobileMenuOpen = signal(false);

    protected readonly sidebarClasses = computed(() => {
        const base =
            'w-64 shrink-0 border-e border-pi-border-subtle bg-pi-surface overflow-y-auto px-3 py-5';
        return this.mobileMenuOpen()
            ? `${base} fixed inset-y-14 start-0 z-40 block shadow-lg lg:static lg:shadow-none`
            : `${base} hidden lg:block`;
    });

    protected onToggleMobileMenu(): void {
        this.mobileMenuOpen.update((open) => !open);
    }

    protected onCloseMobileMenu(): void {
        this.mobileMenuOpen.set(false);
    }

    protected onToggleTheme(): void {
        this.themeService.toggle();
    }
}
