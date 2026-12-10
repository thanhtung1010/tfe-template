import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from 'pi/button';
import { PiFormFieldComponent } from 'pi/form';
import { PiTextareaComponent } from 'pi/textarea';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-textarea-demo-page',
    imports: [
        ReactiveFormsModule,
        DemoCardComponent,
        ApiTableComponent,
        PiTextareaComponent,
        PiFormFieldComponent,
        ButtonComponent,
    ],
    templateUrl: './textarea-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaDemoPageComponent {
    protected readonly basicValue = signal('');
    protected readonly autoGrowValue = signal('Type multiple lines to see the textarea grow automatically...');
    private readonly _formTick = signal(0);

    protected readonly bioControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(10), Validators.maxLength(160)],
    });

    protected readonly profileForm = new FormGroup({
        bio: this.bioControl,
    });

    protected readonly bioInvalid = computed(() => {
        this._formTick();
        return this.bioControl.invalid && (this.bioControl.touched || this.bioControl.dirty);
    });

    constructor() {
        effect((onCleanup) => {
            const sub = this.profileForm.events.subscribe(() => {
                this._formTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly basicHtml = `<pi-textarea [(value)]="notes" placeholder="Write a note..." />`;

    protected readonly autoCountHtml = `<pi-textarea [(value)]="autoGrow" autoSize [rows]="2" placeholder="Auto-growing..." />
<pi-textarea [maxLength]="120" showCount placeholder="Up to 120 characters..." />`;

    protected readonly formFieldHtml = `<pi-form-field label="Bio" hint="Share a short summary (10–160 characters).">
    <pi-textarea [formControl]="bioControl" [maxLength]="160" showCount />
</pi-form-field>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Two-way bound text value.' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "''", description: 'Placeholder text.' },
        { name: 'rows', kind: 'input', type: 'number', defaultValue: '4', description: 'Initial visible row count.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables the textarea.' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Makes the textarea read-only.' },
        { name: 'maxLength', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Maximum character limit.' },
        { name: 'showCount', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Displays character counter at bottom-right.' },
        { name: 'autoSize', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Automatically grows height to fit content.' },
        { name: 'resize', kind: 'input', type: "'none' | 'vertical' | 'both'", defaultValue: "'vertical'", description: 'CSS resize behavior when autoSize is off.' },
        { name: 'status', kind: 'input', type: "'default' | 'error'", defaultValue: "'default'", description: 'Visual validation status.' },
    ];

    protected validateForm(): void {
        this.profileForm.markAllAsTouched();
        this._formTick.update((v) => v + 1);
    }

    protected resetForm(): void {
        this.profileForm.reset();
        this._formTick.update((v) => v + 1);
    }
}
