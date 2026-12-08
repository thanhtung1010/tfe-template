import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiForm, PiFormItem } from 'pi/form';
import { InputComponent } from 'pi/input';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-form-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiForm, PiFormItem, InputComponent, ButtonComponent],
    templateUrl: './form-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormDemoPageComponent {
    protected readonly submittedMsg = signal('');

    protected readonly code = `<pi-form (submitted)="onSubmit()">
    <pi-form-item label="Workspace Name" required helper="Visible in URLs.">
        <pi-input placeholder="Acme Corp" />
    </pi-form-item>
</pi-form>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'layout', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Label-to-control arrangement.' },
        { name: 'labelWidth', kind: 'input', type: 'string', defaultValue: "'140px'", description: 'Label width in horizontal mode.' },
        { name: 'required / helper / error', kind: 'input', type: 'PiFormItem inputs', defaultValue: '—', description: 'Validation & helper metadata.' },
    ];
}
