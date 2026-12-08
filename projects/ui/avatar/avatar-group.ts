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

const OVERFLOW_SIZE_CLASSES: Record<PI_AVATAR_SIZE, string> = {
    sm: 'size-6 text-[10px]',
    md: 'size-8 text-xs',
    lg: 'size-10 text-sm',
    xl: 'size-12 text-base',
};

@Component({
    selector: 'pi-avatar-group',
    templateUrl: './avatar-group.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'inline-flex items-center',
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

    protected readonly overflowClasses = computed(() =>
        [
            'relative -ml-2.5 inline-flex shrink-0 items-center justify-center rounded-full bg-pi-bg-muted font-semibold text-pi-text-secondary ring-2 ring-pi-surface select-none',
            OVERFLOW_SIZE_CLASSES[this.size()],
        ].join(' ')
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
