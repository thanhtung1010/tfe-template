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
    protected readonly time24 = signal<string | null>(null);
    protected readonly time12 = signal<string | null>(null);
    protected readonly selectOnlyTime = signal<string | null>(null);

    protected readonly code = `<pi-time-picker [(value)]="time24" />
<pi-time-picker use12Hours [(value)]="time12" />
<pi-time-picker [allowInput]="false" [(value)]="selectOnlyTime" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string | null', defaultValue: 'new Date().toISOString()', description: 'ISO 8601 timestamp string (defaults to current time on mount; supports CVA).' },
        { name: 'use12Hours', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables 12-hour AM/PM column and formatting.' },
        { name: 'allowInput', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Allows direct keyboard input with auto-colon masking; set false for select-only mode.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'lg'", description: 'Trigger height (32px, 36px, or 40px).' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables interaction.' },
    ];
}
