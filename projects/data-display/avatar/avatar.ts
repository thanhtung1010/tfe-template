import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    signal,
} from '@angular/core';
import { IconComponent } from '@pi/base/icon';
import { PI_AVATAR_SHAPE, PI_AVATAR_SIZE, PI_AVATAR_TONE } from './avatar.types';

const ICON_SIZES: Record<PI_AVATAR_SIZE, number> = {
    sm: 13,
    md: 16,
    lg: 20,
    xl: 24,
};

@Component({
    selector: 'pi-avatar',
    imports: [IconComponent],
    templateUrl: './avatar.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class AvatarComponent {

    readonly src = input<string | undefined>(undefined);
    readonly alt = input<string>('');
    readonly text = input<string | undefined>(undefined);
    readonly icon = input<string | undefined>(undefined);
    readonly size = input<PI_AVATAR_SIZE>('md');
    readonly shape = input<PI_AVATAR_SHAPE>('circle');
    readonly tone = input<PI_AVATAR_TONE>('default');

    private readonly _imgFailed = linkedSignal({
        source: this.src,
        computation: () => false,
    });

    private readonly _groupHidden = signal(false);

    protected readonly hostClasses = computed(() =>
        this._groupHidden() ? 'pi-avatar-host pi-avatar-host--hidden' : 'pi-avatar-host'
    );

    protected readonly showImage = computed(() => Boolean(this.src()) && !this._imgFailed());

    protected readonly initials = computed(() => {
        const raw = this.text()?.trim() ?? '';
        return raw.slice(0, 2).toUpperCase();
    });

    protected readonly showText = computed(() => !this.showImage() && this.initials().length > 0);

    protected readonly resolvedIcon = computed(() => this.icon() || 'user');

    protected readonly iconSize = computed(() => ICON_SIZES[this.size()]);

    protected readonly containerClasses = computed(() =>
        [
            'pi-avatar',
            `pi-avatar--${this.size()}`,
            `pi-avatar--${this.shape()}`,
            `pi-avatar--${this.tone()}`,
        ].join(' ')
    );

    /** Used by AvatarGroupComponent to hide avatars beyond its max count. */
    setGroupHidden(hidden: boolean): void {
        this._groupHidden.set(hidden);
    }

    protected onImageError(): void {
        this._imgFailed.set(true);
    }
}

export { AvatarComponent as PiAvatar };
