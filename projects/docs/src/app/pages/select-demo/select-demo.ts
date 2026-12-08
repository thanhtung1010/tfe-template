import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiSelectOption, PiSelect } from 'pi/select';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-select-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiSelect],
    templateUrl: './select-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectDemoPageComponent {
    protected readonly singleVal = signal<string | null>('ng');
    protected readonly multiVal = signal<readonly string[]>(['ng', 'tw']);

    protected readonly options: readonly IPiSelectOption[] = [
        { value: 'ng', label: 'Angular 22' },
        { value: 'tw', label: 'Tailwind CSS v4' },
        { value: 'ts', label: 'TypeScript 5.8' },
        { value: 'legacy', label: 'Legacy Mode', disabled: true },
    ];

    protected readonly code = `<pi-select [options]="options" [(value)]="singleVal" searchable clearable />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'options', kind: 'input', type: 'readonly IPiSelectOption[]', defaultValue: '[]', description: 'Selectable options.' },
        { name: 'value', kind: 'model', type: 'string | readonly string[] | null', defaultValue: 'null', description: 'Selected value(s) with CVA support.' },
        { name: 'multiple', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables multi-select tag pills.' },
        { name: 'searchable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Shows search filter inside dropdown.' },
        { name: 'clearable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Shows clear button.' },
    ];
}
