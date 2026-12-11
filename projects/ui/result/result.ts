import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from '@angular/core';
import { IconComponent } from 'pi/icon';
import { PI_RESULT_SIZE, PI_RESULT_STATUS } from './result.types';

type ICON_RESULT_STATUS = 'empty' | 'success' | 'info' | 'warning' | 'error';

const STATUS_BADGE_CLASSES: Record<ICON_RESULT_STATUS, string> = {
    empty: 'border-pi-border bg-pi-bg-subtle text-pi-text-muted',
    success: 'bg-pi-success-bg border-pi-success-border text-pi-success',
    info: 'bg-pi-info-bg border-pi-info-border text-pi-info',
    warning: 'bg-pi-warning-bg border-pi-warning-border text-pi-warning',
    error: 'bg-pi-error-bg border-pi-error-border text-pi-error',
};

const STATUS_DEFAULT_ICONS: Record<ICON_RESULT_STATUS, string> = {
    empty: 'inbox',
    success: 'check',
    info: 'info',
    warning: 'circle-alert',
    error: 'x',
};

@Component({
    selector: 'pi-result',
    imports: [IconComponent],
    templateUrl: './result.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class ResultComponent {
    readonly status = input<PI_RESULT_STATUS>('info');
    readonly size = input<PI_RESULT_SIZE>('md');
    readonly title = input<string>('');
    readonly subTitle = input<string>('');
    readonly icon = input<string | undefined>(undefined);

    protected readonly isSmall = computed(() => this.size() === 'sm');

    protected readonly isHttpStatus = computed(() => {
        const s = this.status();
        return s === '403' || s === '404' || s === '500';
    });

    protected readonly showIconBadge = computed(
        () => !this.isHttpStatus() || Boolean(this.icon())
    );

    protected readonly iconSize = computed(() => (this.isSmall() ? 20 : 28));

    protected readonly containerClasses = computed(() =>
        this.isSmall()
            ? 'flex flex-col items-center justify-center px-4 py-5 text-center'
            : 'flex flex-col items-center justify-center px-6 py-8 text-center'
    );

    protected readonly resolvedIconName = computed(() => {
        const custom = this.icon();
        if (custom) return custom;
        const s = this.status();
        return s === '403' || s === '404' || s === '500'
            ? 'info'
            : STATUS_DEFAULT_ICONS[s];
    });

    protected readonly badgeClasses = computed(() => {
        const s = this.status();
        const tone =
            s === '403' || s === '404' || s === '500'
                ? 'bg-pi-surface border-pi-border-strong text-pi-primary'
                : STATUS_BADGE_CLASSES[s];
        const sizeCls = this.isSmall() ? 'h-10 w-10' : 'h-14 w-14';
        return `inline-flex ${sizeCls} items-center justify-center rounded-full border ${tone}`;
    });

    protected readonly httpBadgeClasses = computed(() =>
        this.isSmall()
            ? 'inline-flex h-10 min-w-14 items-center justify-center rounded-pi-lg border border-pi-border-strong bg-pi-surface px-3 font-mono text-base font-bold text-pi-primary'
            : 'inline-flex h-14 min-w-[72px] items-center justify-center rounded-pi-xl border border-pi-border-strong bg-pi-surface px-4 font-mono text-xl font-bold text-pi-primary'
    );

    protected readonly titleClasses = computed(() =>
        this.isSmall()
            ? 'mt-2.5 text-sm font-semibold leading-snug text-pi-text'
            : 'mt-4 text-lg font-bold leading-snug text-pi-text'
    );

    protected readonly subTitleClasses = computed(() =>
        this.isSmall()
            ? 'mt-1 max-w-xs text-xs leading-relaxed text-pi-text-muted'
            : 'mt-1.5 max-w-md text-[13.5px] leading-relaxed text-pi-text-muted'
    );
}

export { ResultComponent as PiResult };
