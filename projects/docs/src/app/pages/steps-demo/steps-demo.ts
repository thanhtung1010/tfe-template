import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IStepItem, StepComponent, StepsComponent } from 'pi/steps';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-steps-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, StepsComponent, StepComponent, ButtonComponent],
    templateUrl: './steps-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepsDemoPageComponent {
    protected readonly interactiveStep = signal(1);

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

    protected readonly statusSizesHtml = `<!-- Error state -->
<pi-steps [steps]="errorSteps" [current]="1" />

<!-- Compact sm size -->
<pi-steps [steps]="compactSteps" [current]="2" size="sm" />`;

    protected readonly verticalHtml = `<pi-steps direction="vertical" [steps]="verticalSteps" [current]="1" />`;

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
            name: 'steps',
            kind: 'input',
            type: 'ReadonlyArray<IStepItem>',
            defaultValue: '[]',
            description: 'Optional data-driven step array; alternatively project <pi-step> children.',
        },
    ];

    protected onPrev(): void {
        this.interactiveStep.update((n) => Math.max(0, n - 1));
    }

    protected onNext(): void {
        this.interactiveStep.update((n) => Math.min(this.basicSteps.length - 1, n + 1));
    }
}
