import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface IApiTableRow {
    readonly name: string;
    readonly kind: 'input' | 'model' | 'output' | 'slot' | 'method';
    readonly type: string;
    readonly defaultValue: string;
    readonly description: string;
}

@Component({
    selector: 'docs-api-table',
    templateUrl: './api-table.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiTableComponent {
    readonly title = input<string>('API Reference');
    readonly rows = input.required<readonly IApiTableRow[]>();
}
