import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
    output,
    signal,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { PI_TAG_APPEARANCE, PI_TAG_SIZE, PI_TAG_VARIANT } from './tag.types';

@Component({
    selector: 'pi-tag',
    imports: [IconComponent],
    templateUrl: './tag.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class TagComponent {

    readonly variant = input<PI_TAG_VARIANT>('default');
    readonly appearance = input<PI_TAG_APPEARANCE>('subtle');
    readonly bordered = input(false, { transform: booleanAttribute });
    readonly size = input<PI_TAG_SIZE>('md');
    readonly icon = input<string | undefined>(undefined);
    readonly closable = input(false, { transform: booleanAttribute });
    readonly removeAriaLabel = input<string>('Remove tag');
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });

    readonly checked = model<boolean>(false);
    readonly closed = output<void>();

    protected readonly visible = signal(true);

    protected readonly hostClasses = computed(() =>
        this.visible() ? 'pi-tag-host' : 'pi-tag-host pi-tag-host--hidden'
    );

    protected readonly iconSize = computed(() => (this.size() === 'sm' ? 12 : 14));

    protected readonly tagClasses = computed(() => {
        const classes = ['pi-tag', `pi-tag--${this.size()}`, `pi-tag--${this.variant()}`];
        if (this.bordered() || this.appearance() === 'bordered') classes.push('pi-tag--bordered');
        if (this.checkable()) classes.push('pi-tag--checkable');
        if (this.checked()) classes.push('pi-tag--checked');
        if (this.disabled()) classes.push('pi-tag--disabled');
        return classes.join(' ');
    });

    protected onTagClick(): void {
        if (this.disabled() || !this.checkable()) {
            return;
        }
        this.checked.update((prev) => !prev);
    }

    protected onClose(event: Event): void {
        event.stopPropagation();
        if (this.disabled()) {
            return;
        }
        this.visible.set(false);
        this.closed.emit();
    }
}

export { TagComponent as PiTag };
