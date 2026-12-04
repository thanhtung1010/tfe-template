import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DocsShellComponent } from './components/docs-shell/docs-shell';

@Component({
    selector: 'docs-root',
    imports: [DocsShellComponent],
    templateUrl: './app.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
