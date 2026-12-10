import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiRadio, PiRadioGroup } from 'pi/radio';
import { PiSwitch } from 'pi/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-radio-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiRadio, PiRadioGroup, PiSwitch, ReactiveFormsModule],
    templateUrl: './radio-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioDemoPageComponent {
    protected readonly planValue = signal<string | number | null>('pro');
    protected readonly notifyValue = signal<string | number | null>('all');
    protected readonly cadenceValue = signal<string | number | null>('weekly');
    protected readonly themeChoice = signal<string | number | null>('dark');
    protected readonly buttonAnimated = signal(true);

    protected readonly reactiveControl = new FormControl<string | null>('pro');
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });

    protected readonly groupHtml = `<pi-radio-group [(value)]="planValue">
    <pi-radio value="starter">Starter</pi-radio>
    <pi-radio value="pro">Pro</pi-radio>
    <pi-radio value="enterprise">Enterprise</pi-radio>
</pi-radio-group>`;

    protected readonly buttonHtml = `<pi-radio-group optionType="button" buttonStyle="solid" [(value)]="cadenceValue">
    <pi-radio value="daily">Daily</pi-radio>
    <pi-radio value="weekly">Weekly</pi-radio>
    <pi-radio value="monthly">Monthly</pi-radio>
</pi-radio-group>

<pi-radio-group optionType="button" buttonStyle="outline" [(value)]="themeChoice">
    <pi-radio value="light">Light</pi-radio>
    <pi-radio value="dark">Dark</pi-radio>
    <pi-radio value="system">System</pi-radio>
</pi-radio-group>`;

    protected readonly formsHtml = `<pi-radio-group [formControl]="reactiveControl">
    <pi-radio value="free">Free</pi-radio>
    <pi-radio value="pro">Pro</pi-radio>
    <pi-radio value="team">Team</pi-radio>
</pi-radio-group>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'PiRadioGroup.value',
            kind: 'model',
            type: 'string | number | null',
            defaultValue: 'null',
            description: 'Selected option value with ControlValueAccessor support.',
        },
        {
            name: 'PiRadioGroup.direction',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'Layout direction in default option mode.',
        },
        {
            name: 'PiRadioGroup.optionType',
            kind: 'input',
            type: "'default' | 'button'",
            defaultValue: "'default'",
            description: 'Renders classic radio circles or 40px segmented buttons.',
        },
        {
            name: 'PiRadioGroup.buttonStyle',
            kind: 'input',
            type: "'solid' | 'outline'",
            defaultValue: "'outline'",
            description: 'Visual style when optionType is button.',
        },
        {
            name: 'PiRadioGroup.animated',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Enables sliding active indicator animation in button mode.',
        },
        {
            name: 'PiRadio.value',
            kind: 'input',
            type: 'string | number',
            defaultValue: "''",
            description: 'Option value matched against parent PiRadioGroup.',
        },
        {
            name: 'PiRadio.disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Disables individual radio option.',
        },
    ];
}
