import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { PI_RESULT_SIZE, PI_RESULT_STATUS } from './result.types';

type ICON_RESULT_STATUS = 'empty' | 'success' | 'info' | 'warning' | 'error';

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
        class: 'pi-result-host',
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
        this.isSmall() ? 'pi-result pi-result--sm' : 'pi-result'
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
        const tone = s === '403' || s === '404' || s === '500' ? 'http' : s;
        return `pi-result-badge pi-result-badge--${tone}`;
    });

    protected readonly httpBadgeClasses = computed(() => 'pi-result-http-badge');
    protected readonly titleClasses = computed(() => 'pi-result-title');
    protected readonly subTitleClasses = computed(() => 'pi-result-subtitle');
}

export { ResultComponent as PiResult };
