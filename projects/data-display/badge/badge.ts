import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
} from '@angular/core';
import { PI_BADGE_STATUS, PI_BADGE_VARIANT } from './badge.types';

@Component({
    selector: 'pi-badge',
    templateUrl: './badge.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-badge-host',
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
    readonly dotAriaLabel = input<string>('Notification dot');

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
        return `pi-badge-status-dot pi-badge-status-dot--${st}`;
    });

    protected readonly standalonePillClasses = computed(
        () => `pi-badge-pill pi-badge-pill--${this.variant()}`
    );

    protected readonly attachedCountClasses = computed(() => 'pi-badge-count');

    protected readonly attachedDotClasses = computed(() => 'pi-badge-dot');
}

export { BadgeComponent as PiBadge };
