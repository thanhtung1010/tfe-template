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
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { PI_ALERT_TYPE } from './alert.types';

const TYPE_CONTAINER_CLASSES: Record<PI_ALERT_TYPE, string> = {
    info: 'bg-pi-info-bg border-pi-info-border',
    success: 'bg-pi-success-bg border-pi-success-border',
    warning: 'bg-pi-warning-bg border-pi-warning-border',
    error: 'bg-pi-error-bg border-pi-error-border',
};

const TYPE_ICON_CLASSES: Record<PI_ALERT_TYPE, string> = {
    info: 'text-pi-info',
    success: 'text-pi-success',
    warning: 'text-pi-warning',
    error: 'text-pi-error',
};

const TYPE_TEXT_CLASSES: Record<PI_ALERT_TYPE, string> = {
    info: 'text-pi-info-text',
    success: 'text-pi-success-text',
    warning: 'text-pi-warning-text',
    error: 'text-pi-error-text',
};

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
    readonly banner = input(false, { transform: booleanAttribute });

    readonly closed = output<void>();

    protected readonly visible = signal(true);

    protected readonly hostClasses = computed(() => (this.visible() ? 'block' : 'hidden'));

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
        const type = this.type();
        const banner = this.banner();
        const hasDesc = this.hasDescription();

        return [
            'flex items-center gap-3 text-sm transition-opacity duration-200',
            hasDesc && 'items-start',
            TYPE_CONTAINER_CLASSES[type],
            banner ? 'border-0 border-b rounded-none px-4 py-2.5' : 'border rounded-pi-lg px-4',
            !banner && (hasDesc ? 'py-3.5' : 'py-2.5'),
        ]
            .filter(Boolean)
            .join(' ');
    });

    protected readonly iconClasses = computed(
        () => `shrink-0 leading-none ${this.hasDescription() ? 'mt-0.5' : ''} ${TYPE_ICON_CLASSES[this.type()]}`
    );

    protected readonly titleClasses = computed(() => {
        const textTone = TYPE_TEXT_CLASSES[this.type()];
        return this.hasDescription()
            ? `font-semibold text-[14.5px] leading-snug ${textTone}`
            : `font-medium text-[13.5px] leading-snug ${textTone}`;
    });

    protected onClose(): void {
        this.visible.set(false);
        this.closed.emit();
    }
}
