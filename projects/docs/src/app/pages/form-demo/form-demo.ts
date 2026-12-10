import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from 'pi/button';
import { PiEditorComponent } from 'pi/editor';
import { PiForm, PiFormFieldComponent } from 'pi/form';
import { InputComponent } from 'pi/input';
import { PiInputNumber } from 'pi/input-number';
import { IPiSelectOption, PiSelect } from 'pi/select';
import { PiTextareaComponent } from 'pi/textarea';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-form-demo-page',
    imports: [
        ReactiveFormsModule,
        DemoCardComponent,
        ApiTableComponent,
        PiForm,
        PiFormFieldComponent,
        InputComponent,
        PiInputNumber,
        PiSelect,
        PiTextareaComponent,
        PiEditorComponent,
        ButtonComponent,
    ],
    templateUrl: './form-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormDemoPageComponent {
    protected readonly submittedMsg = signal('');
    private readonly _formTick = signal(0);

    protected readonly standaloneEmail = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
    });

    protected readonly emailControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
    });
    protected readonly seatsControl = new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(1),
        Validators.max(500),
    ]);
    protected readonly roleControl = new FormControl<string | null>(null, [Validators.required]);
    protected readonly bioControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(10)],
    });
    protected readonly notesControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
    });

    protected readonly profileForm = new FormGroup({
        email: this.emailControl,
        seats: this.seatsControl,
        role: this.roleControl,
        bio: this.bioControl,
        notes: this.notesControl,
    });

    protected readonly roleOptions: readonly IPiSelectOption[] = [
        { label: 'Administrator', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Viewer', value: 'viewer' },
    ];

    protected readonly fieldInvalid = computed(() => {
        this._formTick();
        return {
            email: this.emailControl.invalid && (this.emailControl.touched || this.emailControl.dirty),
            role: this.roleControl.invalid && (this.roleControl.touched || this.roleControl.dirty),
            bio: this.bioControl.invalid && (this.bioControl.touched || this.bioControl.dirty),
            notes: this.notesControl.invalid && (this.notesControl.touched || this.notesControl.dirty),
        };
    });

    protected readonly formStatusText = computed(() => {
        this._formTick();
        return this.profileForm.valid ? 'Valid' : 'Incomplete / Invalid';
    });

    constructor() {
        effect((onCleanup) => {
            const sub = this.profileForm.events.subscribe(() => {
                this._formTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly code = `<pi-form (submitted)="onSubmit()">
    <pi-form-field label="Workspace Name" required hint="Visible in URLs.">
        <pi-input placeholder="Acme Corp" />
    </pi-form-field>
</pi-form>`;

    protected readonly standaloneHtml = `<pi-form-field label="Email" hint="We'll never share your email.">
    <pi-input placeholder="ada@acme.dev" [formControl]="standaloneEmail" />
</pi-form-field>`;

    protected readonly reactiveHtml = `<form [formGroup]="profileForm">
    <pi-form-field label="Work Email" hint="Used for workspace notifications.">
        <pi-input [formControl]="emailControl" />
    </pi-form-field>
    <pi-form-field label="Team Seats" hint="Between 1 and 500 seats.">
        <pi-input-number [formControl]="seatsControl" [min]="1" [max]="500" />
    </pi-form-field>
    <pi-form-field label="Default Role" hint="Assigned to invited members.">
        <pi-select [options]="roleOptions" [formControl]="roleControl" />
    </pi-form-field>
    <pi-form-field label="Summary" hint="At least 10 characters.">
        <pi-textarea [formControl]="bioControl" [rows]="3" />
    </pi-form-field>
    <pi-form-field label="Release Notes" hint="Rich text notes.">
        <pi-editor [formControl]="notesControl" />
    </pi-form-field>
</form>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'layout (pi-form)', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'Label-to-control arrangement for child <pi-form-field> items.' },
        { name: 'labelWidth (pi-form)', kind: 'input', type: 'string', defaultValue: "'140px'", description: 'Label width in horizontal mode.' },
        { name: 'submitted / resetForm (pi-form)', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted on form submit and reset.' },
        { name: 'label (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'Label text rendered above the control (or via [piLabel]).' },
        { name: 'required (pi-form-field)', kind: 'input', type: 'boolean | undefined', defaultValue: 'undefined', description: 'Shows (*) marker; auto-detects Validators.required on NgControl when omitted.' },
        { name: 'hint (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'Helper text shown in the reserved bottom slot when no error is active.' },
        { name: 'error (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'Explicit error message override; falls back to NgControl errors when touched/dirty.' },
        { name: 'forId (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional HTML for attribute linking the label to a native input ID.' },
    ];

    protected validateAll(): void {
        this.profileForm.markAllAsTouched();
        this._formTick.update((v) => v + 1);
    }

    protected resetAll(): void {
        this.profileForm.reset();
        this._formTick.update((v) => v + 1);
    }
}
