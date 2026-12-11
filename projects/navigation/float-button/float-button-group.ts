import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    model,
} from '@angular/core';
import { FloatButtonComponent } from './float-button';
import {
    PI_FLOAT_BUTTON_SHAPE,
    PI_FLOAT_BUTTON_SIZE,
    PI_FLOAT_BUTTON_TRIGGER,
    PI_FLOAT_BUTTON_TYPE,
} from './float-button.types';

@Component({
    selector: 'pi-float-button-group',
    imports: [FloatButtonComponent],
    templateUrl: './float-button-group.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class FloatButtonGroupComponent {
    readonly open = model<boolean>(false);
    readonly trigger = input<PI_FLOAT_BUTTON_TRIGGER>('click');
    readonly icon = input<string>('plus');
    readonly closeIcon = input<string>('x');
    readonly type = input<PI_FLOAT_BUTTON_TYPE>('primary');
    readonly shape = input<PI_FLOAT_BUTTON_SHAPE>('circle');
    readonly size = input<PI_FLOAT_BUTTON_SIZE>('md');
    readonly tooltip = input<string | undefined>(undefined);
    readonly closeTooltip = input<string | undefined>('Close');
    readonly tooltipAlwaysOpen = input(false, { transform: booleanAttribute });
    readonly floating = input(false, { transform: booleanAttribute });
    readonly groupAriaLabel = input<string>('Quick actions');
    readonly openAriaLabel = input<string>('Open quick actions');
    readonly closeAriaLabel = input<string>('Close quick actions');

    protected readonly hostClasses = computed(() =>
        this.floating() ? 'pi-float-button-host pi-float-button-host--floating' : 'pi-float-button-host'
    );

    protected readonly triggerIcon = computed(() =>
        this.open() ? this.closeIcon() : this.icon()
    );

    protected readonly resolvedTriggerTooltip = computed(() =>
        this.open() ? this.closeTooltip() : this.tooltip()
    );

    protected readonly triggerAriaLabel = computed(() =>
        this.open() ? this.closeAriaLabel() : (this.tooltip() ?? this.openAriaLabel())
    );

    protected onTriggerClick(): void {
        if (this.trigger() === 'click') {
            this.open.update((current) => !current);
        }
    }

    protected onMouseEnter(): void {
        if (this.trigger() === 'hover') {
            this.open.set(true);
        }
    }

    protected onMouseLeave(): void {
        if (this.trigger() === 'hover') {
            this.open.set(false);
        }
    }
}
