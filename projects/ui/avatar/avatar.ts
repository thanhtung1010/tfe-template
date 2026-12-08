import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
    linkedSignal,
    signal,
} from '@angular/core';
import { SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import { PI_AVATAR_SHAPE, PI_AVATAR_SIZE, PI_AVATAR_TONE } from './avatar.types';

const PI_ICON_USER =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';

const SIZE_CLASSES: Record<PI_AVATAR_SIZE, string> = {
    sm: 'size-6 text-[10px]',
    md: 'size-8 text-xs',
    lg: 'size-10 text-sm',
    xl: 'size-12 text-base',
};

const ICON_SIZES: Record<PI_AVATAR_SIZE, number> = {
    sm: 13,
    md: 16,
    lg: 20,
    xl: 24,
};

const SHAPE_CLASSES: Record<PI_AVATAR_SHAPE, string> = {
    circle: 'rounded-full',
    square: 'rounded-pi-md',
};

const TONE_CLASSES: Record<PI_AVATAR_TONE, string> = {
    default: 'bg-pi-bg-muted text-pi-text-secondary',
    primary: 'bg-pi-primary-subtle text-pi-on-sweet',
    success: 'bg-pi-success-bg text-pi-success-text',
    warning: 'bg-pi-warning-bg text-pi-warning-text',
    error: 'bg-pi-error-bg text-pi-error-text',
    info: 'bg-pi-info-bg text-pi-info-text',
};

@Component({
    selector: 'pi-avatar',
    imports: [SvgLoaderComponent],
    templateUrl: './avatar.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class AvatarComponent {
    private readonly _svgService = inject(SvgLoaderService);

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
        this._groupHidden() ? 'hidden' : 'inline-flex shrink-0 align-middle'
    );

    protected readonly showImage = computed(() => Boolean(this.src()) && !this._imgFailed());

    protected readonly initials = computed(() => {
        const raw = this.text()?.trim() ?? '';
        return raw.slice(0, 2).toUpperCase();
    });

    protected readonly showText = computed(() => !this.showImage() && this.initials().length > 0);

    protected readonly resolvedIcon = computed(() => this.icon() || 'pi-user');

    protected readonly iconSize = computed(() => ICON_SIZES[this.size()]);

    protected readonly containerClasses = computed(() =>
        [
            'relative inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold select-none',
            SIZE_CLASSES[this.size()],
            SHAPE_CLASSES[this.shape()],
            TONE_CLASSES[this.tone()],
        ].join(' ')
    );

    constructor() {
        this._svgService.registerIcons({
            'pi-user': PI_ICON_USER,
        });
    }

    /** Used by AvatarGroupComponent to hide avatars beyond its max count. */
    setGroupHidden(hidden: boolean): void {
        this._groupHidden.set(hidden);
    }

    protected onImageError(): void {
        this._imgFailed.set(true);
    }
}

export { AvatarComponent as PiAvatar };
