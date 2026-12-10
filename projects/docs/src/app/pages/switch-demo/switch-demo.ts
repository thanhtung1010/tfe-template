import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiSwitch } from 'pi/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-switch-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiSwitch, ReactiveFormsModule],
    templateUrl: './switch-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwitchDemoPageComponent {
    protected readonly emailEnabled = signal(true);
    protected readonly autoSave = signal(false);
    protected readonly innerTextChecked = signal(true);
    protected readonly singleIconChecked = signal(true);
    protected readonly themeIconChecked = signal(false);
    protected readonly checkIconChecked = signal(true);

    protected readonly reactiveControl = new FormControl(true, { nonNullable: true });
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });

    protected readonly sizesHtml = `<pi-switch size="sm" />
<pi-switch size="sm" [checked]="true" />
<pi-switch size="md" />
<pi-switch size="md" [checked]="true" />`;

    protected readonly statesHtml = `<pi-switch />
<pi-switch [checked]="true" />
<pi-switch disabled />
<pi-switch disabled [checked]="true" />
<pi-switch loading />
<pi-switch loading [checked]="true" />`;

    protected readonly variantsHtml = `<pi-switch [(checked)]="emailEnabled" description="Receive weekly digest and security alerts.">
    Email notifications
</pi-switch>
<pi-switch [(checked)]="innerTextChecked" checkedLabel="ON" uncheckedLabel="OFF" />`;

    protected readonly iconsHtml = `<!-- Single icon in both states -->
<pi-switch [(checked)]="singleIconChecked" icon="bell">Alerts</pi-switch>

<!-- Distinct active / inactive icons -->
<pi-switch [(checked)]="themeIconChecked" activeIcon="sun" inactiveIcon="moon">Theme</pi-switch>
<pi-switch [(checked)]="checkIconChecked" activeIcon="check" inactiveIcon="x" size="sm">Confirmed</pi-switch>`;

    protected readonly formsHtml = `<pi-switch [formControl]="reactiveControl">Dark mode sync</pi-switch>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'checked',
            kind: 'model',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Two-way signal state with ControlValueAccessor support.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'Switch height: 20px (sm) or 24px (md).',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Disables interaction.',
        },
        {
            name: 'loading',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Displays an inline spinner inside the thumb and blocks toggling.',
        },
        {
            name: 'checkedLabel / uncheckedLabel',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Optional short indicator text (e.g. ON / OFF) inside the track.',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | null',
            defaultValue: 'null',
            description: 'Icon name rendered inside the thumb circle in both states.',
        },
        {
            name: 'activeIcon / inactiveIcon',
            kind: 'input',
            type: 'string | null',
            defaultValue: 'null',
            description: 'Icon names rendered inside the thumb when checked or unchecked (override icon).',
        },
        {
            name: 'description',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Optional helper description next to the switch.',
        },
    ];
}
