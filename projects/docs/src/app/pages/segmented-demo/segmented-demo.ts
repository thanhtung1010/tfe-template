import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiSegmentedOption, PiSegmented } from 'pi/segmented';
import { PiSwitch } from 'pi/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-segmented-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiSegmented, PiSwitch],
    templateUrl: './segmented-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SegmentedDemoPageComponent {
    protected readonly period = signal('weekly');
    protected readonly view = signal('grid');
    protected readonly animated = signal(true);

    protected readonly periodOptions: readonly IPiSegmentedOption[] = [
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly', disabled: true },
    ];

    protected readonly iconOptions: readonly IPiSegmentedOption[] = [
        { value: 'list', icon: 'file-text' },
        { value: 'grid', icon: 'layers' },
    ];

    protected readonly basicCode = `<pi-segmented [options]="periodOptions" [(value)]="period" size="md" [animated]="animated()" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'options', kind: 'input', type: 'readonly IPiSegmentedOption[]', defaultValue: '[]', description: 'Segmented option items.' },
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Two-way bound selected value.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Control height (32 / 36 / 40px).' },
        { name: 'block', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Stretches to full container width.' },
        { name: 'animated', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Enables sliding pill indicator animation.' },
    ];
}
