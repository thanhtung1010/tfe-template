import {
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    effect,
    input,
} from '@angular/core';
import { AvatarComponent } from './avatar';
import { PI_AVATAR_SIZE } from './avatar.types';

@Component({
    selector: 'pi-avatar-group',
    templateUrl: './avatar-group.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-avatar-group-host',
    },
})
export class AvatarGroupComponent {
    readonly max = input<number | undefined>(undefined);
    readonly size = input<PI_AVATAR_SIZE>('md');
    readonly overflowCount = input<number | undefined>(undefined);

    protected readonly avatars = contentChildren(AvatarComponent);

    protected readonly resolvedOverflow = computed(() => {
        const explicit = this.overflowCount();
        if (explicit !== undefined && explicit > 0) {
            return explicit;
        }
        const max = this.max();
        const total = this.avatars().length;
        if (max !== undefined && max >= 0 && total > max) {
            return total - max;
        }
        return 0;
    });

    protected readonly overflowClasses = computed(
        () => `pi-avatar-overflow pi-avatar-overflow--${this.size()}`
    );

    constructor() {
        effect(() => {
            const list = this.avatars();
            const max = this.max();
            list.forEach((avatar, idx) => {
                avatar.setGroupHidden(max !== undefined && max >= 0 && idx >= max);
            });
        });
    }
}

export { AvatarGroupComponent as PiAvatarGroup };
