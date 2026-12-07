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
    host: {
        class: 'block min-h-dvh',
    },
})
export class DocsShellComponent {
    protected readonly themeService = inject(ThemeService);
    protected readonly categories = DOCS_NAV_CATEGORIES;
    protected readonly mobileMenuOpen = signal(false);

    protected readonly sidebarClasses = computed(() => {
        const base =
            'w-60 shrink-0 border-e border-pi-border bg-pi-surface overflow-y-auto overscroll-contain px-3 py-4.5';
        const desktop =
            'lg:sticky lg:top-14 lg:bottom-auto lg:z-auto lg:block lg:h-[calc(100dvh-3.5rem)] lg:shadow-none';
        return this.mobileMenuOpen()
            ? `${base} fixed top-14 bottom-0 start-0 z-40 block h-[calc(100dvh-3.5rem)] shadow-lg ${desktop}`
            : `${base} hidden ${desktop}`;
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
