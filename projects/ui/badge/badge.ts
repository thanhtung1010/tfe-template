import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_BADGE_STATUS, PI_BADGE_VARIANT } from './badge.types';

const STATUS_DOT_CLASSES: Record<PI_BADGE_STATUS, string> = {
    default: 'bg-pi-text-muted',
    processing: 'bg-pi-info animate-pulse',
    success: 'bg-pi-success',
    warning: 'bg-pi-warning',
    error: 'bg-pi-error',
};

const PILL_VARIANT_CLASSES: Record<PI_BADGE_VARIANT, string> = {
    default: 'bg-pi-bg-muted text-pi-text border border-pi-border',
    primary: 'bg-pi-primary text-pi-primary-fg',
    subtle: 'bg-pi-primary-subtle text-pi-on-sweet border border-pi-sweet-border',
};

@Component({
    selector: 'pi-badge',
    templateUrl: './badge.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-flex items-center align-middle',
    },
})
export class BadgeComponent {
    readonly count = input<number | undefined>(undefined);
    readonly overflowCount = input<number>(99);
    readonly showZero = input(false, { transform: booleanAttribute });
    readonly dot = input(false, { transform: booleanAttribute });
    readonly status = input<PI_BADGE_STATUS | undefined>(undefined);
    readonly text = input<string | undefined>(undefined);
    readonly variant = input<PI_BADGE_VARIANT>('default');
    readonly standalone = input(false, { transform: booleanAttribute });

    protected readonly isStatusMode = computed(() => this.status() !== undefined);

    protected readonly shouldShowCount = computed(() => {
        const value = this.count();
        if (value === undefined) {
            return false;
        }
        return value > 0 || (value === 0 && this.showZero());
    });

    protected readonly displayCount = computed(() => {
        const value = this.count() ?? 0;
        const max = this.overflowCount();
        return value > max ? `${max}+` : `${value}`;
    });

    protected readonly statusDotClasses = computed(() => {
        const st = this.status() ?? 'default';
        return `inline-block size-2 shrink-0 rounded-full ${STATUS_DOT_CLASSES[st]}`;
    });

    protected readonly standalonePillClasses = computed(() =>
        [
            'inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2.5 text-xs leading-none font-semibold select-none',
            PILL_VARIANT_CLASSES[this.variant()],
        ].join(' ')
    );

    protected readonly attachedCountClasses = computed(() =>
        'absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-pi-error px-1.5 text-[11px] leading-none font-semibold text-pi-primary-fg ring-2 ring-pi-surface select-none'
    );

    protected readonly attachedDotClasses = computed(() =>
        'absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-pi-error ring-2 ring-pi-surface'
    );
}

export { BadgeComponent as PiBadge };
