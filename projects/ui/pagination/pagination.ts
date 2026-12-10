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
import { IconComponent } from 'pi/icon';
import { PiOverlayService } from 'pi/internal/overlay';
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
        class: 'block w-full',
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
        if (total <= 0) return '0 of 0';
        const size = this.effectivePageSize();
        const current = this.currentPage();
        const start = (current - 1) * size + 1;
        const end = Math.min(total, current * size);
        return `${start}–${end} of ${total}`;
    });

    protected readonly pageList = computed<ReadonlyArray<number>>(() =>
        Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
    );

    protected readonly iconSize = computed(() => (this.size() === 'sm' ? 14 : 16));

    private readonly _controlHeightClass = computed(() =>
        this.size() === 'sm' ? 'h-8 text-[13px] rounded-pi-sm' : 'h-9 text-sm rounded-pi-md'
    );

    private readonly _buttonSizeClasses = computed(() =>
        this.size() === 'sm'
            ? 'h-8 min-w-8 px-2 text-[13px] rounded-pi-sm'
            : 'h-9 min-w-9 px-2.5 text-sm rounded-pi-md'
    );

    protected readonly comboboxClasses = computed(() => {
        const base = `inline-flex items-center overflow-hidden border bg-pi-surface transition-colors ${this._controlHeightClass()}`;
        return this.disabled()
            ? `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`
            : `${base} border-pi-border-strong focus-within:border-pi-primary hover:border-pi-border-hover`;
    });

    protected readonly comboboxInputClasses = computed(() =>
        this.disabled()
            ? 'h-full w-10 bg-transparent px-1.5 text-center font-semibold text-pi-text-disabled outline-none cursor-not-allowed tabular-nums'
            : 'h-full w-10 bg-transparent px-1.5 text-center font-semibold text-pi-text outline-none tabular-nums'
    );

    protected readonly comboboxTriggerClasses = computed(() =>
        this.disabled()
            ? 'inline-flex h-full items-center justify-center border-l border-pi-border px-1.5 text-pi-text-disabled cursor-not-allowed'
            : 'inline-flex h-full cursor-pointer items-center justify-center border-l border-pi-border px-1.5 text-pi-text-muted transition-colors hover:bg-pi-surface-hover hover:text-pi-text'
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

    protected readonly simpleInputClasses = computed(() => {
        const base =
            this.size() === 'sm'
                ? 'h-8 w-11 text-[13px] rounded-pi-sm'
                : 'h-9 w-12 text-sm rounded-pi-md';
        return `${base} border border-pi-border-strong bg-pi-surface px-1.5 text-center font-semibold text-pi-text focus:border-pi-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-pi-bg-disabled disabled:text-pi-text-disabled`;
    });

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
        const sizeCls = this._buttonSizeClasses();

        const makePage = (p: number): IPaginationToken => {
            const active = p === current;
            let stateCls =
                'border border-pi-border bg-pi-surface text-pi-text hover:bg-pi-surface-hover transition-colors cursor-pointer';
            if (active) {
                stateCls = isDisabled
                    ? 'bg-pi-primary/60 text-pi-primary-fg cursor-not-allowed'
                    : 'bg-pi-primary text-pi-primary-fg font-semibold cursor-pointer';
            } else if (isDisabled) {
                stateCls =
                    'border border-pi-border bg-pi-bg-disabled text-pi-text-disabled cursor-not-allowed';
            }
            return {
                kind: 'page',
                page: p,
                active,
                classes: `inline-flex items-center justify-center font-medium select-none tabular-nums ${sizeCls} ${stateCls}`,
                key: `page-${p}`,
            };
        };

        const makeJump = (kind: 'jump-prev' | 'jump-next'): IPaginationToken => ({
            kind,
            classes: `inline-flex items-center justify-center font-medium select-none pointer-events-none cursor-default ${sizeCls} ${
                isDisabled ? 'text-pi-text-disabled' : 'text-pi-text-muted'
            }`,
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
        const sizeCls = this._buttonSizeClasses();
        const padCls = wide ? 'gap-1 px-2.5' : '';
        const stateCls = isDisabled
            ? 'border border-pi-border bg-pi-bg-disabled text-pi-text-disabled cursor-not-allowed'
            : 'border border-pi-border bg-pi-surface text-pi-text-secondary hover:bg-pi-surface-hover hover:text-pi-text cursor-pointer';
        return `inline-flex items-center justify-center font-medium transition-colors select-none ${sizeCls} ${padCls} ${stateCls}`;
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
