import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from 'pi/button';
import { InputComponent } from 'pi/input';
import { IStepItem, StepComponent, StepsComponent } from 'pi/steps';
import { PiSwitch } from 'pi/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-steps-demo-page',
    imports: [
        ReactiveFormsModule,
        DemoCardComponent,
        ApiTableComponent,
        StepsComponent,
        StepComponent,
        ButtonComponent,
        InputComponent,
        PiSwitch,
    ],
    templateUrl: './steps-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepsDemoPageComponent {
    protected readonly interactiveStep = signal(1);
    protected readonly formStep = signal(0);
    protected readonly formAnimated = signal(true);
    private readonly _formTick = signal(0);

    protected readonly accountNameControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
    });
    protected readonly accountEmailControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
    });
    protected readonly accountForm = new FormGroup({
        name: this.accountNameControl,
        email: this.accountEmailControl,
    });

    protected readonly workspaceControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3)],
    });

    protected readonly membersArray = new FormArray<FormControl<string>>(
        [
            new FormControl('', {
                nonNullable: true,
                validators: [Validators.required, Validators.email],
            }),
        ],
        [Validators.minLength(1)]
    );

    protected readonly memberControls = signal<ReadonlyArray<FormControl<string>>>([
        ...this.membersArray.controls,
    ]);

    protected readonly step1State = computed(() => {
        this._formTick();
        return {
            nameInvalid: this.accountNameControl.invalid && this.accountNameControl.touched,
            emailInvalid: this.accountEmailControl.invalid && this.accountEmailControl.touched,
        };
    });

    protected readonly step2State = computed(() => {
        this._formTick();
        return {
            invalid: this.workspaceControl.invalid && this.workspaceControl.touched,
        };
    });

    protected readonly memberRows = computed(() => {
        this._formTick();
        return this.memberControls().map((ctrl, idx) => ({
            idx,
            ctrl,
            invalid: ctrl.invalid && ctrl.touched,
        }));
    });

    protected readonly allFormsValid = computed(() => {
        this._formTick();
        return (
            this.accountForm.valid &&
            this.workspaceControl.valid &&
            this.membersArray.valid
        );
    });

    constructor() {
        effect((onCleanup) => {
            const subs = [
                this.accountForm.events.subscribe(() => this._formTick.update((v) => v + 1)),
                this.workspaceControl.events.subscribe(() => this._formTick.update((v) => v + 1)),
                this.membersArray.events.subscribe(() => this._formTick.update((v) => v + 1)),
            ];
            onCleanup(() => subs.forEach((s) => s.unsubscribe()));
        });
    }

    protected readonly basicSteps: readonly IStepItem[] = [
        { title: 'Account', description: 'Credentials verified' },
        { title: 'Workspace', description: 'Configure team settings' },
        { title: 'Billing', description: 'Select a plan' },
        { title: 'Launch', description: 'Review and deploy' },
    ];

    protected readonly errorSteps: readonly IStepItem[] = [
        { title: 'Upload', description: 'Archive received' },
        { title: 'Validate', description: 'Schema check failed', status: 'error' },
        { title: 'Build', description: 'Pending validation' },
        { title: 'Publish', description: 'Waiting on build' },
    ];

    protected readonly compactSteps: readonly IStepItem[] = [
        { title: 'Select Source' },
        { title: 'Map Fields' },
        { title: 'Import Data' },
        { title: 'Complete' },
    ];

    protected readonly verticalSteps: readonly IStepItem[] = [
        { title: 'Repository Connected', description: 'Linked to github.com/acme/tfe-template on main branch.' },
        { title: 'Environment Variables', description: 'Add API keys and configure SSR runtime secrets.' },
        { title: 'Domain Verification', description: 'TXT record not found for docs.acme.dev. Retry DNS check.', status: 'error' },
        { title: 'Production Rollout', description: 'Deploy SSR bundle and warm edge cache.' },
    ];

    protected readonly interactiveHtml = `<pi-steps [(current)]="currentStep" clickable>
    <pi-step title="Account" description="Credentials verified" />
    <pi-step title="Workspace" description="Configure team settings" />
    <pi-step title="Billing" description="Select a plan" />
    <pi-step title="Launch" description="Review and deploy" />
</pi-steps>`;

    protected readonly formSyncedHtml = `<pi-steps [(current)]="formStep" [animated]="formAnimated()" clickable>
    <pi-step title="Account" description="FormGroup (name & email)" [form]="accountForm">
        <!-- Step 1 form fields -->
    </pi-step>
    <pi-step title="Workspace" description="FormControl (min 3 chars)" [form]="workspaceControl">
        <!-- Step 2 form field -->
    </pi-step>
    <pi-step title="Team" description="FormArray (member emails)" [form]="membersArray">
        <!-- Step 3 form array -->
    </pi-step>
</pi-steps>`;

    protected readonly statusSizesHtml = `<!-- Error state -->
<pi-steps [steps]="errorSteps" [current]="1" />

<!-- Compact sm size -->
<pi-steps [steps]="compactSteps" [current]="2" size="sm" />`;

    protected readonly verticalHtml = `<pi-steps direction="vertical" [steps]="verticalSteps" [current]="1" clickable />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'current',
            kind: 'model',
            type: 'number',
            defaultValue: '0',
            description: 'Zero-based index of the active step (supports two-way binding).',
        },
        {
            name: 'direction',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'Layout orientation of the step sequence.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'Indicator size (24px for sm, 32px for md).',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'wait' | 'process' | 'finish' | 'error' | undefined",
            defaultValue: 'undefined',
            description: 'Optional status override for the current step.',
        },
        {
            name: 'clickable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Allows clicking steps to jump directly to them.',
        },
        {
            name: 'animated',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Enables smooth connector fill, badge color, and icon pop-in animations.',
        },
        {
            name: 'steps',
            kind: 'input',
            type: 'ReadonlyArray<IStepItem>',
            defaultValue: '[]',
            description: 'Optional data-driven step array; alternatively project <pi-step> children.',
        },
        {
            name: 'form (pi-step)',
            kind: 'input',
            type: 'AbstractControl | null',
            defaultValue: 'null',
            description: 'Syncs step status (error / process / finish / wait) from a FormGroup, FormControl, or FormArray.',
        },
    ];

    protected onPrev(): void {
        this.interactiveStep.update((n) => Math.max(0, n - 1));
    }

    protected onNext(): void {
        this.interactiveStep.update((n) => Math.min(this.basicSteps.length - 1, n + 1));
    }

    protected onFormPrev(): void {
        this.formStep.update((n) => Math.max(0, n - 1));
    }

    protected onFormNext(): void {
        const controls = [this.accountForm, this.workspaceControl, this.membersArray];
        const currentCtrl = controls[this.formStep()];
        currentCtrl.markAllAsTouched();
        this._formTick.update((v) => v + 1);
        if (currentCtrl.valid && this.formStep() < controls.length - 1) {
            this.formStep.update((n) => n + 1);
        }
    }

    protected addMember(): void {
        this.membersArray.push(
            new FormControl('', {
                nonNullable: true,
                validators: [Validators.required, Validators.email],
            })
        );
        this.memberControls.set([...this.membersArray.controls]);
        this._formTick.update((v) => v + 1);
    }

    protected removeMember(index: number): void {
        if (this.membersArray.length <= 1) return;
        this.membersArray.removeAt(index);
        this.memberControls.set([...this.membersArray.controls]);
        this._formTick.update((v) => v + 1);
    }

    protected resetForms(): void {
        this.accountForm.reset();
        this.workspaceControl.reset();
        while (this.membersArray.length > 1) {
            this.membersArray.removeAt(this.membersArray.length - 1);
        }
        this.membersArray.reset();
        this.memberControls.set([...this.membersArray.controls]);
        this.formStep.set(0);
        this._formTick.update((v) => v + 1);
    }
}
