import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { ButtonComponent } from 'pi/button';
import { InputComponent } from 'pi/input';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-input-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        InputComponent,
        ButtonComponent,
        ReactiveFormsModule,
        FormField,
    ],
    templateUrl: './input-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputDemoPageComponent {
    protected readonly basicValue = signal('Hello Pi UI');
    protected readonly passwordValue = signal('secret-token');
    protected readonly countValue = signal('Angular 22');

    protected readonly reactiveControl = new FormControl('Reactive value', { nonNullable: true });
    protected readonly reactiveDisabled = signal(false);
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });
    protected readonly reactiveToggleLabel = computed(() =>
        this.reactiveDisabled() ? 'Enable Control' : 'Disable Control'
    );

    private readonly _signalModel = signal({ username: '' });
    protected readonly profileForm = form(this._signalModel, (path) => {
        required(path.username, { message: 'Username is required' });
    });

    protected readonly signalUsernameValue = computed(() => this.profileForm.username().value());
    protected readonly signalUsernameError = computed(() => {
        const state = this.profileForm.username();
        return state.invalid() && state.touched();
    });
    protected readonly signalErrorMessage = computed(() => {
        const errors = this.profileForm.username().errors();
        return errors[0]?.message ?? 'Invalid value';
    });

    protected readonly basicHtml = `<pi-input [(value)]="basicValue" placeholder="Enter text" allowClear />`;

    protected readonly sizesVariantsHtml = `<pi-input size="sm" placeholder="Small outlined" />
<pi-input size="md" placeholder="Medium outlined" />
<pi-input size="lg" placeholder="Large outlined" />
<pi-input variant="filled" placeholder="Filled variant" />
<pi-input variant="borderless" placeholder="Borderless variant" />`;

    protected readonly adornmentsHtml = `<pi-input prefixIcon="search" placeholder="Search components..." allowClear />
<pi-input suffixIcon="mail" placeholder="you@example.com" />
<pi-input addonBefore="https://" addonAfter=".dev" placeholder="angular" />
<pi-input type="password" [(value)]="passwordValue" prefixIcon="lock" />
<pi-input [(value)]="countValue" showCount [maxLength]="30" />`;

    protected readonly formsHtml = `<!-- Reactive Forms (ControlValueAccessor) -->
<pi-input [formControl]="reactiveControl" allowClear />

<!-- Angular 22 Signal Forms (FormValueControl<string>) -->
<pi-input [formField]="profileForm.username" placeholder="Required username" allowClear />`;

    protected readonly formsTs = `private readonly _signalModel = signal({ username: '' });
protected readonly profileForm = form(this._signalModel, (path) => {
    required(path.username, { message: 'Username is required' });
});`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'value',
            kind: 'model',
            type: 'string',
            defaultValue: "''",
            description: 'Two-way signal value (also bound automatically by Signal Forms FormField).',
        },
        {
            name: 'type',
            kind: 'input',
            type: "'text' | 'password' | 'email' | 'number' | 'search' | 'tel' | 'url'",
            defaultValue: "'text'",
            description: 'Native input type.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'md'",
            description: 'Height and padding scale.',
        },
        {
            name: 'variant',
            kind: 'input',
            type: "'outlined' | 'filled' | 'borderless'",
            defaultValue: "'outlined'",
            description: 'Surface border/fill style.',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'' | 'error' | 'warning'",
            defaultValue: "''",
            description: 'Validation highlight status (auto-derives error from Signal Forms invalid+touched).',
        },
        {
            name: 'allowClear',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Shows clear icon button when non-empty and editable.',
        },
        {
            name: 'passwordToggle',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Shows eye visibility toggle when type="password".',
        },
        {
            name: 'showCount / maxLength',
            kind: 'input',
            type: 'boolean / number',
            defaultValue: 'false / undefined',
            description: 'Displays live character counter inside the input wrapper.',
        },
        {
            name: 'prefixIcon / suffixIcon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Icon names rendered via <pi-svg-loader>.',
        },
        {
            name: 'addonBefore / addonAfter',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Joined prefix/suffix text labels outside the input box.',
        },
        {
            name: 'cleared',
            kind: 'output',
            type: 'void',
            defaultValue: '—',
            description: 'Emits when the clear button resets the input.',
        },
    ];

    protected onToggleReactiveDisabled(): void {
        const next = !this.reactiveDisabled();
        this.reactiveDisabled.set(next);
        if (next) {
            this.reactiveControl.disable();
        } else {
            this.reactiveControl.enable();
        }
    }
}
