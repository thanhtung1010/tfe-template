import {
    EnvironmentProviders,
    InjectionToken,
    inject,
    makeEnvironmentProviders,
    provideAppInitializer,
} from '@angular/core';
import { IconService } from './icon.service';

export const DEFAULT_PI_ICON_SPRITE_URL = '/assets/svg/sprite.svg';

export interface IPiIconConfig {
    readonly spriteUrl?: string;
    readonly spriteUrls?: readonly string[];
    readonly baseUrl?: string;
    readonly symbolPrefix?: string;
    readonly defaultSize?: number | string;
}

export const PI_ICON_CONFIG = new InjectionToken<IPiIconConfig>('PI_ICON_CONFIG');

export function providePiIcon(config: IPiIconConfig = {}): EnvironmentProviders {
    return makeEnvironmentProviders([
        {
            provide: PI_ICON_CONFIG,
            useValue: config,
        },
        provideAppInitializer(() => {
            void inject(IconService).init();
        }),
    ]);
}
