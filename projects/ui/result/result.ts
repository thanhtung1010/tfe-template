import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
} from '@angular/core';
import { IconComponent } from 'pi/icon';
import { PI_RESULT_STATUS } from './result.types';

type SEMANTIC_RESULT_STATUS = 'success' | 'info' | 'warning' | 'error';

const STATUS_BADGE_CLASSES: Record<SEMANTIC_RESULT_STATUS, string> = {
    success: 'bg-pi-success-bg border-pi-success-border text-pi-success',
    info: 'bg-pi-info-bg border-pi-info-border text-pi-info',
    warning: 'bg-pi-warning-bg border-pi-warning-border text-pi-warning',
    error: 'bg-pi-error-bg border-pi-error-border text-pi-error',
};

const STATUS_DEFAULT_ICONS: Record<SEMANTIC_RESULT_STATUS, string> = {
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
    readonly title = input<string>('');
    readonly subTitle = input<string>('');
    readonly icon = input<string | undefined>(undefined);

    protected readonly isHttpStatus = computed(() => {
        const s = this.status();
        return s === '404' || s === '403';
    });

    protected readonly showIconBadge = computed(
        () => !this.isHttpStatus() || Boolean(this.icon())
    );

    protected readonly resolvedIconName = computed(() => {
        const custom = this.icon();
        if (custom) return custom;
        const s = this.status();
        return s === '404' || s === '403' ? 'info' : STATUS_DEFAULT_ICONS[s];
    });

    protected readonly badgeClasses = computed(() => {
        const s = this.status();
        const tone =
            s === '404' || s === '403'
                ? 'bg-pi-surface border-pi-border-strong text-pi-primary'
                : STATUS_BADGE_CLASSES[s];
        return `inline-flex h-14 w-14 items-center justify-center rounded-full border ${tone}`;
    });
}
