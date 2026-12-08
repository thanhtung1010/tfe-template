import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiTimePicker } from 'pi/time-picker';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-time-picker-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTimePicker],
    templateUrl: './time-picker-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimePickerDemoPageComponent {
    protected readonly time24 = signal<string | null>('17:30:00');
    protected readonly time12 = signal<string | null>('05:30:00 PM');

    protected readonly code = `<pi-time-picker [(value)]="time24" />
<pi-time-picker use12Hours [(value)]="time12" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string | null', defaultValue: 'null', description: 'Selected time string with CVA support.' },
        { name: 'use12Hours', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables 12-hour AM/PM column.' },
    ];
}
