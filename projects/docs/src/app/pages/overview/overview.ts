import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AlertComponent } from 'pi/alert';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import { DOCS_NAV_CATEGORIES } from '../../data/nav';

@Component({
    selector: 'docs-overview-page',
    imports: [RouterLink, TranslatePipe, AlertComponent, ButtonComponent, IconComponent],
    templateUrl: './overview.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewPageComponent {
    protected readonly categories = DOCS_NAV_CATEGORIES;

    protected readonly installSnippet = `npm install pi -E`;

    protected readonly stylesSnippet = `/* src/styles.css */
@import "tailwindcss";
@import "pi/styles";`;

    protected readonly providerSnippet = `import { providePiIcon } from 'pi/icon';

providePiIcon({ spriteUrl: '/assets/svg/sprite.svg' });`;
}
