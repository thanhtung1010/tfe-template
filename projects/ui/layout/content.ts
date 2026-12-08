import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'pi-content',
    templateUrl: './content.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block flex-1 min-w-0 min-h-0 bg-pi-bg text-pi-text',
    },
})
export class ContentComponent {}
