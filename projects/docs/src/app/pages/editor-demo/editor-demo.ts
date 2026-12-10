import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from 'pi/button';
import { PiEditorComponent } from 'pi/editor';
import { PiFormFieldComponent } from 'pi/form';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-editor-demo-page',
    imports: [
        ReactiveFormsModule,
        DemoCardComponent,
        ApiTableComponent,
        PiEditorComponent,
        PiFormFieldComponent,
        ButtonComponent,
    ],
    templateUrl: './editor-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorDemoPageComponent {
    protected readonly htmlContent = signal(
        '<h2>Release Notes</h2><p>Edit this text or test <strong>formatting</strong>, <em>lists</em>, and <u>quotes</u>.</p>'
    );

    private readonly _formTick = signal(0);
    protected readonly articleControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
    });
    protected readonly articleForm = new FormGroup({
        body: this.articleControl,
    });

    protected readonly articleInvalid = computed(() => {
        this._formTick();
        return (
            this.articleControl.invalid &&
            (this.articleControl.touched || this.articleControl.dirty)
        );
    });

    constructor() {
        effect((onCleanup) => {
            const sub = this.articleForm.events.subscribe(() => {
                this._formTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly basicHtml = `<pi-editor [(value)]="htmlContent" placeholder="Write rich content..." />`;

    protected readonly formFieldHtml = `<pi-form-field label="Article Body" hint="Supports bold, lists, headings, and blockquotes.">
    <pi-editor [formControl]="articleControl" />
</pi-form-field>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Two-way bound sanitized HTML string.' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "'Write something...'", description: 'Placeholder text when editor is empty.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables toolbar and editing.' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Prevents editing while keeping content readable.' },
        { name: 'minHeight', kind: 'input', type: 'string', defaultValue: "'160px'", description: 'Minimum height of the editable area.' },
        { name: 'maxHeight', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'Optional max height before scrolling.' },
        { name: 'status', kind: 'input', type: "'default' | 'error'", defaultValue: "'default'", description: 'Visual validation status.' },
    ];

    protected injectXssPayload(): void {
        this.htmlContent.set(
            '<img src=x onerror=alert(1)><script>alert(1)</script><p style="color:red" onclick="evil()"><strong>Safe</strong> text</p><span class="pi-text-lg evil-class">Large safe text</span>'
        );
    }

    protected resetEditor(): void {
        this.htmlContent.set(
            '<h2>Release Notes</h2><p>Edit this text or test <strong>formatting</strong>, <em>lists</em>, and <u>quotes</u>.</p>'
        );
    }

    protected validateArticle(): void {
        this.articleForm.markAllAsTouched();
        this._formTick.update((v) => v + 1);
    }

    protected resetArticle(): void {
        this.articleForm.reset();
        this._formTick.update((v) => v + 1);
    }
}
