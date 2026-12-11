import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    Signal,
    WritableSignal,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    model,
    signal,
    viewChild,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { PiOverlayService } from '@pi/base/internal/overlay';
import { PI_PAGINATION_SIZE } from './pagination.types';

interface IPaginationToken {
    readonly kind: 'page' | 'jump-prev' | 'jump-next';
    readonly page?: number;
    readonly active?: boolean;
    readonly classes: string;
    readonly key: string;
}

interface IDropdownCoords {
    readonly top: number;
    readonly left: number;
    readonly transformOrigin: string;
}

const ALLOWED_NAV_KEYS = new Set([
    'Backspace',
    'Delete',
    'Tab',
    'Escape',
    'Enter',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
]);

@Component({
    selector: 'pi-pagination',
    imports: [IconComponent],
    templateUrl: './pagination.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-pagination-host',
    },
})
export class PaginationComponent {
    private readonly _overlay = inject(PiOverlayService);

    readonly page = model<number>(1);
    readonly pageSize = model<number>(20);
    readonly total = input<number>(0);
    readonly size = input<PI_PAGINATION_SIZE>('md');
    readonly simple = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly showTotal = input(false, { transform: booleanAttribute });
    readonly showSizeChanger = input(false, { transform: booleanAttribute });
    readonly pageSizeOptions = input<ReadonlyArray<number>>([10, 20, 50, 100]);
    readonly pageLabel = input<string>('Page');
    readonly showingLabel = input<string>('showing');
    readonly itemsLabel = input<string>('items');
    readonly prevLabel = input<string>('Prev');
    readonly nextLabel = input<string>('Next');
    readonly ofLabel = input<string>('of');
    readonly ariaLabel = input<string>('Pagination');
    readonly prevPageAriaLabel = input<string>('Previous page');
    readonly nextPageAriaLabel = input<string>('Next page');
    readonly currentPageAriaLabel = input<string>('Current page');
    readonly selectPageAriaLabel = input<string>('Select page');
    readonly itemsPerPageAriaLabel = input<string>('Items per page');
    readonly selectItemsPerPageAriaLabel = input<string>('Select items per page');
    readonly availablePagesAriaLabel = input<string>('Available pages');
    readonly pageSizeOptionsAriaLabel = input<string>('Page size options');

    protected readonly pageDropdownOpen = signal(false);
    protected readonly limitDropdownOpen = signal(false);

    protected readonly pageCoords = signal<IDropdownCoords>({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });
    protected readonly limitCoords = signal<IDropdownCoords>({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });

    protected readonly pageTriggerRef = viewChild<ElementRef<HTMLElement>>('pageTriggerRef');
    protected readonly pagePanelRef = viewChild<ElementRef<HTMLElement>>('pagePanelRef');
    protected readonly limitTriggerRef = viewChild<ElementRef<HTMLElement>>('limitTriggerRef');
    protected readonly limitPanelRef = viewChild<ElementRef<HTMLElement>>('limitPanelRef');

    constructor() {
        this._bindDropdownOverlay(
            this.pageDropdownOpen,
            this.pageTriggerRef,
            this.pagePanelRef,
            this.pageCoords,
            () => this.pageDropdownOpen.set(false)
        );
        this._bindDropdownOverlay(
            this.limitDropdownOpen,
            this.limitTriggerRef,
            this.limitPanelRef,
            this.limitCoords,
            () => this.limitDropdownOpen.set(false)
        );
    }

    protected readonly effectivePageSize = computed(() => Math.max(1, this.pageSize()));

    protected readonly totalPages = computed(() =>
        Math.max(1, Math.ceil(this.total() / this.effectivePageSize()))
    );

    protected readonly currentPage = computed(() =>
        Math.min(Math.max(1, this.page()), this.totalPages())
    );

    protected readonly isPrevDisabled = computed(
        () => this.disabled() || this.currentPage() <= 1
    );

    protected readonly isNextDisabled = computed(
        () => this.disabled() || this.currentPage() >= this.totalPages()
    );

    protected readonly totalRangeText = computed(() => {
        const total = this.total();
        const ofText = this.ofLabel();
        if (total <= 0) return `0 ${ofText} 0`;
        const size = this.effectivePageSize();
        const current = this.currentPage();
        const start = (current - 1) * size + 1;
        const end = Math.min(total, current * size);
        return `${start}–${end} ${ofText} ${total}`;
    });

    protected readonly pageList = computed<ReadonlyArray<number>>(() =>
        Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
    );

    protected readonly iconSize = computed(() => (this.size() === 'sm' ? 14 : 16));

    protected readonly comboboxClasses = computed(() =>
        this.disabled() ? 'pi-pagination-combobox pi-pagination-combobox--disabled' : 'pi-pagination-combobox'
    );

    protected readonly comboboxInputClasses = computed(() =>
        this.disabled() ? 'pi-pagination-combobox-input pi-pagination-combobox-input--disabled' : 'pi-pagination-combobox-input'
    );

    protected readonly comboboxTriggerClasses = computed(() =>
        this.disabled() ? 'pi-pagination-combobox-trigger pi-pagination-combobox-trigger--disabled' : 'pi-pagination-combobox-trigger'
    );

    protected readonly prevIconButtonClasses = computed(() =>
        this._navButtonClasses(this.isPrevDisabled(), false)
    );

    protected readonly nextIconButtonClasses = computed(() =>
        this._navButtonClasses(this.isNextDisabled(), false)
    );

    protected readonly prevWideButtonClasses = computed(() =>
        this._navButtonClasses(this.isPrevDisabled(), true)
    );

    protected readonly nextWideButtonClasses = computed(() =>
        this._navButtonClasses(this.isNextDisabled(), true)
    );

    protected readonly simpleInputClasses = computed(() => 'pi-pagination-simple-input');

    protected readonly pageItems = computed<ReadonlyArray<IPaginationToken>>(() =>
        this._buildTokens(false)
    );

    protected readonly compactPageItems = computed<ReadonlyArray<IPaginationToken>>(() =>
        this._buildTokens(true)
    );

    private _buildTokens(compact: boolean): ReadonlyArray<IPaginationToken> {
        const total = this.totalPages();
        const current = this.currentPage();
        const isDisabled = this.disabled();

        const makePage = (p: number): IPaginationToken => {
            const active = p === current;
            const classes = ['pi-pagination-btn', 'pi-pagination-page'];
            if (active) classes.push('pi-pagination-page--active');
            if (isDisabled) classes.push('pi-pagination-btn--disabled');
            return {
                kind: 'page',
                page: p,
                active,
                classes: classes.join(' '),
                key: `page-${p}`,
            };
        };

        const makeJump = (kind: 'jump-prev' | 'jump-next'): IPaginationToken => ({
            kind,
            classes: isDisabled
                ? 'pi-pagination-btn pi-pagination-jump pi-pagination-btn--disabled'
                : 'pi-pagination-btn pi-pagination-jump',
            key: kind,
        });

        if (compact) {
            if (total <= 3) {
                return Array.from({ length: total }, (_, idx) => makePage(idx + 1));
            }
            const tokens: IPaginationToken[] = [makePage(1)];
            if (current > 2) {
                tokens.push(makeJump('jump-prev'));
            }
            if (current !== 1 && current !== total) {
                tokens.push(makePage(current));
            }
            if (current < total - 1) {
                tokens.push(makeJump('jump-next'));
            }
            tokens.push(makePage(total));
            return tokens;
        }

        if (total <= 7) {
            return Array.from({ length: total }, (_, idx) => makePage(idx + 1));
        }

        const tokens: IPaginationToken[] = [makePage(1)];

        if (current <= 4) {
            for (let p = 2; p <= 5; p++) {
                tokens.push(makePage(p));
            }
            tokens.push(makeJump('jump-next'));
        } else if (current >= total - 3) {
            tokens.push(makeJump('jump-prev'));
            for (let p = total - 4; p < total; p++) {
                tokens.push(makePage(p));
            }
        } else {
            tokens.push(makeJump('jump-prev'));
            tokens.push(makePage(current - 1));
            tokens.push(makePage(current));
            tokens.push(makePage(current + 1));
            tokens.push(makeJump('jump-next'));
        }

        tokens.push(makePage(total));
        return tokens;
    }

    private _navButtonClasses(isDisabled: boolean, wide: boolean): string {
        const classes = ['pi-pagination-btn', 'pi-pagination-nav'];
        if (wide) classes.push('pi-pagination-nav--wide');
        if (isDisabled) classes.push('pi-pagination-btn--disabled');
        return classes.join(' ');
    }

    private _bindDropdownOverlay(
        isOpen: Signal<boolean>,
        triggerRef: Signal<ElementRef<HTMLElement> | undefined>,
        panelRef: Signal<ElementRef<HTMLElement> | undefined>,
        coords: WritableSignal<IDropdownCoords>,
        onClose: () => void
    ): void {
        effect((onCleanup) => {
            if (!isOpen()) return;
            const trigger = triggerRef()?.nativeElement;
            const panel = panelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 4);
            coords.set({
                top: pos.top,
                left: pos.left,
                transformOrigin: pos.transformOrigin,
            });

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onDismiss: onClose,
            });
            onCleanup(unbind);
        });
    }

    protected togglePageDropdown(): void {
        if (this.disabled()) return;
        this.limitDropdownOpen.set(false);
        this.pageDropdownOpen.update((v) => !v);
    }

    protected toggleLimitDropdown(): void {
        if (this.disabled()) return;
        this.pageDropdownOpen.set(false);
        this.limitDropdownOpen.update((v) => !v);
    }

    protected goToPage(target: number): void {
        if (this.disabled()) return;
        const clamped = Math.min(Math.max(1, target), this.totalPages());
        if (clamped !== this.currentPage()) {
            this.page.set(clamped);
        }
        this.pageDropdownOpen.set(false);
    }

    protected selectPageSize(nextSize: number): void {
        if (this.disabled()) return;
        const clamped = Math.max(1, Math.trunc(nextSize));
        if (clamped !== this.effectivePageSize()) {
            this.pageSize.set(clamped);
            this.page.set(1);
        }
        this.limitDropdownOpen.set(false);
    }

    protected onPrev(): void {
        this.goToPage(this.currentPage() - 1);
    }

    protected onNext(): void {
        this.goToPage(this.currentPage() + 1);
    }

    protected onNumericKeyDown(event: KeyboardEvent): void {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (ALLOWED_NAV_KEYS.has(event.key)) return;
        if (!/^\d$/.test(event.key)) {
            event.preventDefault();
        }
    }

    protected onNumericInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const sanitized = input.value.replace(/\D+/g, '');
        if (input.value !== sanitized) {
            input.value = sanitized;
        }
    }

    protected onPageInputCommit(event: Event, closeDropdown: boolean): void {
        const input = event.target as HTMLInputElement;
        const parsed = Number.parseInt(input.value, 10);
        const clamped = Number.isNaN(parsed)
            ? 1
            : Math.min(Math.max(1, parsed), this.totalPages());
        if (!this.disabled()) {
            this.page.set(clamped);
        }
        input.value = String(this.disabled() ? this.currentPage() : clamped);
        if (closeDropdown) {
            this.pageDropdownOpen.set(false);
        }
    }

    protected onLimitInputCommit(event: Event, closeDropdown: boolean): void {
        const input = event.target as HTMLInputElement;
        const parsed = Number.parseInt(input.value, 10);
        const clamped = Number.isNaN(parsed) ? 1 : Math.max(1, parsed);
        if (!this.disabled() && clamped !== this.effectivePageSize()) {
            this.pageSize.set(clamped);
            this.page.set(1);
        }
        input.value = String(this.disabled() ? this.effectivePageSize() : clamped);
        if (closeDropdown) {
            this.limitDropdownOpen.set(false);
        }
    }
}

export { PaginationComponent as PiPagination };
