import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
    signal,
} from '@angular/core';
import { ButtonComponent } from '@pi/base/button';
import { IconComponent } from '@pi/base/icon';
import { PI_ALERT_TYPE } from './alert.types';

const TYPE_DEFAULT_ICONS: Record<PI_ALERT_TYPE, string> = {
    info: 'info',
    success: 'circle-check',
    warning: 'circle-alert',
    error: 'circle-x',
};

@Component({
    selector: 'pi-alert',
    imports: [ButtonComponent, IconComponent],
    templateUrl: './alert.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class AlertComponent {

    readonly type = input<PI_ALERT_TYPE>('info');
    readonly title = input<string>('');
    readonly description = input<string>('');
    readonly showIcon = input(false, { transform: booleanAttribute });
    readonly icon = input<string | undefined>(undefined);
    readonly closable = input(false, { transform: booleanAttribute });
    readonly closeText = input<string | undefined>(undefined);
    readonly closeAriaLabel = input<string>('Close alert');
    readonly banner = input(false, { transform: booleanAttribute });

    readonly closed = output<void>();

    protected readonly visible = signal(true);

    protected readonly hostClasses = computed(() =>
        this.visible() ? 'pi-alert-host' : 'pi-alert-host pi-alert-host--hidden'
    );

    protected readonly shouldShowIcon = computed(() => this.showIcon() || this.banner());

    protected readonly hasDescription = computed(() => this.description().length > 0);

    protected readonly resolvedIconName = computed(
        () => this.icon() || TYPE_DEFAULT_ICONS[this.type()]
    );

    protected readonly iconSize = computed(() => (this.hasDescription() ? 18 : 16));

    protected readonly ariaRole = computed(() => {
        const type = this.type();
        return type === 'error' || type === 'warning' ? 'alert' : 'status';
    });

    protected readonly containerClasses = computed(() => {
        const classes = ['pi-alert', `pi-alert--${this.type()}`];
        if (this.banner()) classes.push('pi-alert--banner');
        if (this.hasDescription()) classes.push('pi-alert--with-desc');
        return classes.join(' ');
    });

    protected readonly iconClasses = computed(() => 'pi-alert-icon');

    protected readonly titleClasses = computed(() => 'pi-alert-title');

    protected onClose(): void {
        this.visible.set(false);
        this.closed.emit();
    }
}
