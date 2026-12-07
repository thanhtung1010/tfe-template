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
@import "pi/styles";`;

    protected readonly providerSnippet = `import { providePiSvgLoader } from 'pi/svg-loader';

providePiSvgLoader({ spriteUrls: ['/assets/svg/sprite.svg'] });`;
}
