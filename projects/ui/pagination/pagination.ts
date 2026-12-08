import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
} from '@angular/core';
import {
    PI_ICON_CHEVRON_DOWN,
    PI_ICON_CHEVRON_LEFT,
    PI_ICON_CHEVRON_RIGHT,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { PI_PAGINATION_SIZE } from './pagination.types';

interface IPaginationToken {
    readonly kind: 'page' | 'jump-prev' | 'jump-next';
    readonly page?: number;
    readonly active?: boolean;
    readonly classes: string;
    readonly key: string;
}

@Component({
    selector: 'pi-pagination',
    imports: [SvgLoaderComponent],
    templateUrl: './pagination.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PaginationComponent {
    private readonly _svgService = inject(SvgLoaderService);

    readonly page = model<number>(1);
    readonly pageSize = model<number>(20);
    readonly total = input<number>(0);
    readonly size = input<PI_PAGINATION_SIZE>('md');
    readonly simple = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly showTotal = input(false, { transform: booleanAttribute });
    readonly showSizeChanger = input(false, { transform: booleanAttribute });
    readonly pageSizeOptions = input<ReadonlyArray<number>>([10, 20, 50, 100]);

    constructor() {
        this._svgService.registerIcons({
            'pi-chevron-left': PI_ICON_CHEVRON_LEFT,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
            'pi-chevron-down': PI_ICON_CHEVRON_DOWN,
        });
    }

    protected readonly totalPages = computed(() =>
        Math.max(1, Math.ceil(this.total() / Math.max(1, this.pageSize())))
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

    protected readonly isExtended = computed(
        () => this.showTotal() || this.showSizeChanger()
    );

    protected readonly totalRangeText = computed(() => {
        const total = this.total();
        if (total <= 0) return 'Showing 0 of 0';
        const size = Math.max(1, this.pageSize());
        const current = this.currentPage();
        const start = (current - 1) * size + 1;
        const end = Math.min(total, current * size);
        return `Showing ${start}–${end} of ${total}`;
    });

    protected readonly iconSize = computed(() => (this.size() === 'sm' ? 14 : 16));

    protected readonly containerClasses = computed(() =>
        this.isExtended()
            ? 'flex w-full flex-wrap items-center justify-between gap-4'
            : 'flex w-full flex-wrap items-center gap-1.5'
    );

    protected readonly listGapClasses = computed(() =>
        this.size() === 'sm' ? 'flex items-center gap-1' : 'flex items-center gap-1.5'
    );

    private readonly _sizeClasses = computed(() =>
        this.size() === 'sm'
            ? 'h-8 min-w-8 px-2 text-[13px] rounded-pi-sm'
            : 'h-9 min-w-9 px-2.5 text-sm rounded-pi-md'
    );

    protected readonly prevButtonClasses = computed(() =>
        this._navButtonClasses(this.isPrevDisabled())
    );

    protected readonly nextButtonClasses = computed(() =>
        this._navButtonClasses(this.isNextDisabled())
    );

    protected readonly simpleInputClasses = computed(() => {
        const base = this.size() === 'sm' ? 'h-8 w-11 text-[13px] rounded-pi-sm' : 'h-9 w-12 text-sm rounded-pi-md';
        return `${base} border border-pi-border-strong bg-pi-surface px-1.5 text-center font-semibold text-pi-text focus:border-pi-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-pi-bg-disabled disabled:text-pi-text-disabled`;
    });

    protected readonly selectClasses = computed(() => {
        const h = this.size() === 'sm' ? 'h-8 text-[13px] rounded-pi-sm' : 'h-9 text-[13px] rounded-pi-md';
        return `${h} appearance-none border border-pi-border-strong bg-pi-surface pl-3 pr-8 font-medium text-pi-text transition-colors hover:border-pi-border-hover focus:border-pi-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-pi-bg-disabled disabled:text-pi-text-disabled`;
    });

    protected readonly pageItems = computed<ReadonlyArray<IPaginationToken>>(() => {
        const total = this.totalPages();
        const current = this.currentPage();
        const isDisabled = this.disabled();
        const sizeCls = this._sizeClasses();

        const makePage = (p: number): IPaginationToken => {
            const active = p === current;
            let stateCls =
                'border border-pi-border bg-pi-surface text-pi-text hover:bg-pi-surface-hover cursor-pointer';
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
                classes: `inline-flex items-center justify-center font-medium transition-colors select-none ${sizeCls} ${stateCls}`,
                key: `page-${p}`,
            };
        };

        const makeJump = (kind: 'jump-prev' | 'jump-next'): IPaginationToken => ({
            kind,
            classes: `inline-flex items-center justify-center font-medium transition-colors select-none ${sizeCls} ${
                isDisabled
                    ? 'text-pi-text-disabled cursor-not-allowed'
                    : 'text-pi-text-muted hover:bg-pi-surface-hover hover:text-pi-text cursor-pointer'
            }`,
            key: kind,
        });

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
    });

    private _navButtonClasses(isDisabled: boolean): string {
        const sizeCls = this._sizeClasses();
        const stateCls = isDisabled
            ? 'border border-pi-border bg-pi-bg-disabled text-pi-text-disabled cursor-not-allowed'
            : 'border border-pi-border bg-pi-surface text-pi-text-secondary hover:bg-pi-surface-hover hover:text-pi-text cursor-pointer';
        return `inline-flex items-center justify-center transition-colors ${sizeCls} ${stateCls}`;
    }

    protected goToPage(target: number): void {
        if (this.disabled()) return;
        const clamped = Math.min(Math.max(1, target), this.totalPages());
        if (clamped !== this.currentPage()) {
            this.page.set(clamped);
        }
    }

    protected onPrev(): void {
        this.goToPage(this.currentPage() - 1);
    }

    protected onNext(): void {
        this.goToPage(this.currentPage() + 1);
    }

    protected onJumpPrev(): void {
        this.goToPage(this.currentPage() - 5);
    }

    protected onJumpNext(): void {
        this.goToPage(this.currentPage() + 5);
    }

    protected onPageSizeChange(event: Event): void {
        const select = event.target as HTMLSelectElement;
        const nextSize = Number(select.value);
        if (!Number.isNaN(nextSize) && nextSize > 0) {
            this.pageSize.set(nextSize);
            this.page.set(1);
        }
    }

    protected onSimpleInputCommit(event: Event): void {
        const input = event.target as HTMLInputElement;
        const parsed = Number.parseInt(input.value, 10);
        if (!Number.isNaN(parsed)) {
            this.goToPage(parsed);
        }
        input.value = String(this.currentPage());
    }
}

export { PaginationComponent as PiPagination };
