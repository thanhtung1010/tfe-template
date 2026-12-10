import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
    PiInputNumber,
    PiNumberSeparatorDirective,
    PiNumberSeparatorPipe,
} from 'pi/input-number';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-input-number-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        PiInputNumber,
        PiNumberSeparatorPipe,
        PiNumberSeparatorDirective,
        ReactiveFormsModule,
    ],
    templateUrl: './input-number-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputNumberDemoPageComponent {
    protected readonly stackedValue = signal<number | null>(42);
    protected readonly splitValue = signal<number | null>(12);
    protected readonly plainNumberValue = signal<number | null>(1250000);
    protected readonly currencyValue = signal<number | null>(1250000);
    protected readonly percentValue = signal<number | null>(24.5);

    protected readonly reactiveControl = new FormControl<number | null>(50);
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });

    protected readonly directiveControl = new FormControl<number | null>(9876543.21);
    protected readonly directiveValue = toSignal(this.directiveControl.valueChanges, {
        initialValue: this.directiveControl.value,
    });

    protected readonly sizesHtml = `<pi-input-number size="sm" [value]="10" />
<pi-input-number size="md" [value]="25" />
<pi-input-number size="lg" [value]="100" />`;

    protected readonly controlsHtml = `<pi-input-number controlsMode="stacked" [(value)]="stackedValue" [min]="0" [max]="100" />
<pi-input-number controlsMode="split" [(value)]="splitValue" [min]="0" [max]="50" />
<pi-input-number controlsMode="none" [(value)]="plainNumberValue" separator />`;

    protected readonly separatorHtml = `<!-- View with piNumberSeparator pipe -->
<span>{{ currencyValue() | piNumberSeparator:',':'.':2 }}</span>

<!-- Native <input> with [piNumberSeparator] directive -->
<input type="text" piNumberSeparator [formControl]="directiveControl" />`;

    protected readonly statesHtml = `<pi-input-number [value]="12" />
<pi-input-number [value]="12" disabled />
<pi-input-number [value]="999" status="error" />
<pi-input-number [(value)]="currencyValue" prefix="$" [precision]="2" separator [step]="10" />
<pi-input-number [(value)]="percentValue" suffix="%" [step]="0.5" [min]="0" [max]="100" />`;

    protected readonly formsHtml = `<pi-input-number [formControl]="reactiveControl" [min]="0" [max]="100" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'value',
            kind: 'model',
            type: 'number | null',
            defaultValue: 'null',
            description: 'Numeric value signal with ControlValueAccessor support.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'lg'",
            description: 'Input height: 32px (sm), 36px (md), or 40px (lg).',
        },
        {
            name: 'controlsMode',
            kind: 'input',
            type: "'stacked' | 'split' | 'none'",
            defaultValue: "'stacked'",
            description: 'Right-side stacked steppers, split - / value / + buttons, or no buttons.',
        },
        {
            name: 'separator / decimalSeparator',
            kind: 'input',
            type: 'boolean | string / string',
            defaultValue: "false / '.'",
            description: "Enables thousand grouping separator (defaults to ',' when true).",
        },
        {
            name: 'piNumberSeparator (Pipe & Directive)',
            kind: 'input',
            type: 'PiNumberSeparatorPipe | input[piNumberSeparator]',
            defaultValue: "','",
            description: 'Pipe for formatting display numbers and directive for native <input> CVA formatting.',
        },
        {
            name: 'min / max / step',
            kind: 'input',
            type: 'number',
            defaultValue: 'undefined / undefined / 1',
            description: 'Bounds (clamped on blur) and stepper increment.',
        },
        {
            name: 'precision',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'Fixed decimal places formatted on blur and step.',
        },
        {
            name: 'prefix / suffix',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Optional currency or unit affixes inside the input.',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'default' | 'error'",
            defaultValue: "'default'",
            description: 'Validation highlight status.',
        },
    ];
}
