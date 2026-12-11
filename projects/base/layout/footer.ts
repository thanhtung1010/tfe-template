import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'pi-footer',
    templateUrl: './footer.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-layout-footer',
    },
})
export class FooterComponent {}
