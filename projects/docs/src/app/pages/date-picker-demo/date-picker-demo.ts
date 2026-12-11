import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiDateRange, PiDatePicker } from 'pi/date-picker';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-date-picker-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiDatePicker],
    templateUrl: './date-picker-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatePickerDemoPageComponent {
    protected readonly singleDate = signal<string | null>(null);
    protected readonly formattedDate = signal<string | null>(new Date(2026, 11, 31).toISOString());
    protected readonly selectOnlyDate = signal<string | null>(null);
    protected readonly rangeDate = signal<IPiDateRange>({ start: null, end: null });

    protected readonly code = `<pi-date-picker [(value)]="singleDate" />
<pi-date-picker format="DD/MM/YYYY" [(value)]="formattedDate" />
<pi-date-picker [allowInput]="false" [(value)]="selectOnlyDate" />
<pi-date-picker mode="range" [(value)]="rangeDate" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'mode', kind: 'input', type: "'single' | 'range'", defaultValue: "'single'", description: 'Single date or start/end range selection.' },
        { name: 'value', kind: 'model', type: 'string | IPiDateRange | null', defaultValue: 'null', description: 'Bound ISO 8601 timestamp string or range (blank null by default; supports CVA).' },
        { name: 'format', kind: 'input', type: 'string', defaultValue: "'YYYY-MM-DD'", description: 'Display format pattern (e.g. DD/MM/YYYY, MMM D, YYYY); output remains ISO 8601.' },
        { name: 'allowInput', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Allows typing YYYY-MM-DD directly in single mode; set false for select-only.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'lg'", description: 'Trigger height (32px, 36px, or 40px).' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables interaction.' },
    ];
}
