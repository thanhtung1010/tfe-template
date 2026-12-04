import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlertComponent } from 'pi/alert';
import { ButtonComponent } from 'pi/button';
import { SvgLoaderComponent } from 'pi/svg-loader';
import { DOCS_NAV_CATEGORIES } from '../../data/nav';

@Component({
    selector: 'docs-overview-page',
    imports: [RouterLink, AlertComponent, ButtonComponent, SvgLoaderComponent],
    templateUrl: './overview.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPageComponent {
    protected readonly categories = DOCS_NAV_CATEGORIES;

    protected readonly installSnippet = `npm install pi -E`;

    protected readonly stylesSnippet = `/* src/styles.css */
@import "tailwindcss";
@import "pi/styles";

/* Optional: override design tokens */
:root {
    --pi-primary: #1677ff;
    --pi-radius-md: 6px;
}`;

    protected readonly providerSnippet = `import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { providePiSvgLoader } from 'pi/svg-loader';

export const appConfig: ApplicationConfig = {
    providers: [
        provideHttpClient(withFetch()),
        providePiSvgLoader({
            spriteUrls: ['/assets/svg/sprite.svg'],
        }),
    ],
};`;
}
