import { provideHttpClient, withFetch } from '@angular/common/http';
import {
    ApplicationConfig,
    provideBrowserGlobalErrorListeners,
    provideZonelessChangeDetection,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { providePiSvgLoader } from 'pi/svg-loader';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideZonelessChangeDetection(),
        provideRouter(
            routes,
            withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })
        ),
        provideClientHydration(withEventReplay()),
        provideHttpClient(withFetch()),
        providePiSvgLoader({
            spriteUrls: ['/assets/svg/sprite.svg'],
        }),
    ],
};
