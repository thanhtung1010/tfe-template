import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'pi-footer',
    templateUrl: './footer.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block shrink-0 border-t border-pi-border bg-pi-bg-subtle px-6 py-3.5 text-xs text-pi-text-muted',
    },
})
export class FooterComponent {}
