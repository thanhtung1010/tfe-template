import {
    EnvironmentProviders,
    InjectionToken,
    inject,
    makeEnvironmentProviders,
    provideAppInitializer,
} from '@angular/core';
import { SvgLoaderService } from './svg-loader.service';

export interface IPiSvgLoaderConfig {
    readonly spriteUrls?: readonly string[];
    readonly baseUrl?: string;
    readonly symbolPrefix?: string;
    readonly defaultSize?: number | string;
    readonly icons?: Readonly<Record<string, string>>;
}

export const PI_SVG_LOADER_CONFIG = new InjectionToken<IPiSvgLoaderConfig>(
    'PI_SVG_LOADER_CONFIG'
);

export function providePiSvgLoader(config: IPiSvgLoaderConfig = {}): EnvironmentProviders {
    return makeEnvironmentProviders([
        {
            provide: PI_SVG_LOADER_CONFIG,
            useValue: config,
        },
        provideAppInitializer(() => {
            inject(SvgLoaderService).loadConfiguredSprites();
        }),
    ]);
}
