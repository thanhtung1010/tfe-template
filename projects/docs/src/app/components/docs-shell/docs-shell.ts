import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    afterNextRender,
    computed,
    inject,
    signal,
    viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { filter } from 'rxjs';
import { DOCS_NAV_CATEGORIES } from '../../data/nav';
import { LanguageService } from '../../services/language.service';
import { ThemeService } from '../../services/theme.service';

@Component({
    selector: 'docs-shell',
    imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe, ButtonComponent, IconComponent],
    templateUrl: './docs-shell.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block min-h-dvh',
    },
})
export class DocsShellComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _router = inject(Router);
    private readonly _destroyRef = inject(DestroyRef);

    protected readonly themeService = inject(ThemeService);
    protected readonly languageService = inject(LanguageService);
    protected readonly categories = DOCS_NAV_CATEGORIES;
    protected readonly mobileMenuOpen = signal(false);
    protected readonly sidebarRef = viewChild<ElementRef<HTMLElement>>('sidebarRef');

    private _initialScrollDone = false;

    constructor() {
        afterNextRender(() => {
            this._initialScrollDone = true;
            this._scrollActiveIntoView('instant', false);
        });

        this._router.events
            .pipe(
                filter((event): event is NavigationEnd => event instanceof NavigationEnd),
                takeUntilDestroyed(this._destroyRef)
            )
            .subscribe(() => {
                if (!this._initialScrollDone || !isPlatformBrowser(this._platformId)) return;
                requestAnimationFrame(() => {
                    this._scrollActiveIntoView('smooth', true);
                });
            });
    }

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

    protected onToggleLanguage(): void {
        this.languageService.toggle();
    }

    private _scrollActiveIntoView(behavior: ScrollBehavior, onlyIfOutOfView: boolean): void {
        if (!isPlatformBrowser(this._platformId)) return;
        const container = this.sidebarRef()?.nativeElement;
        if (!container || container.clientHeight === 0) return;

        const activeItem = container.querySelector<HTMLElement>('[aria-current="page"]');
        if (!activeItem) return;

        const containerRect = container.getBoundingClientRect();
        const itemRect = activeItem.getBoundingClientRect();

        if (
            onlyIfOutOfView &&
            itemRect.top >= containerRect.top &&
            itemRect.bottom <= containerRect.bottom
        ) {
            return;
        }

        const targetTop =
            container.scrollTop +
            (itemRect.top - containerRect.top) -
            container.clientHeight / 2 +
            itemRect.height / 2;

        container.scrollTo({
            top: Math.max(0, targetTop),
            behavior,
        });
    }
}
