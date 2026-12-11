import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'pi-content',
    templateUrl: './content.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-layout-content',
    },
})
export class ContentComponent {}
