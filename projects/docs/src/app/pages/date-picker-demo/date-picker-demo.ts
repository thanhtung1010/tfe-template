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
    protected readonly singleDate = signal<string | null>('2026-12-08');
    protected readonly rangeDate = signal<IPiDateRange>({ start: '2026-12-08', end: '2026-12-12' });

    protected readonly code = `<pi-date-picker [(value)]="singleDate" />
<pi-date-picker mode="range" [(value)]="rangeDate" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'mode', kind: 'input', type: "'single' | 'range'", defaultValue: "'single'", description: 'Single date or start/end range selection.' },
        { name: 'value', kind: 'model', type: 'string | IPiDateRange | null', defaultValue: 'null', description: 'Bound ISO date or range with CVA support.' },
    ];
}
