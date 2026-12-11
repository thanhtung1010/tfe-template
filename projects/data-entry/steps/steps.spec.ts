import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { StepsComponent } from './steps';
import { IStepItem } from './steps.types';

describe('StepsComponent', () => {
    let fixture: ComponentFixture<StepsComponent>;

    const sampleSteps: readonly IStepItem[] = [
        { title: 'Account', description: 'Verify email' },
        { title: 'Workspace', description: 'Team settings' },
        { title: 'Billing', description: 'Select plan' },
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [StepsComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(StepsComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should mark current step with aria-current="step" and allow clickable navigation', () => {
        fixture.componentRef.setInput('steps', sampleSteps);
        fixture.componentRef.setInput('current', 1);
        fixture.componentRef.setInput('clickable', true);
        fixture.detectChanges();

        const activeStep = fixture.nativeElement.querySelector('[aria-current="step"]') as HTMLElement;
        expect(activeStep).toBeTruthy();
        expect(activeStep.textContent).toContain('Workspace');

        const stepButtons = fixture.nativeElement.querySelectorAll('pi-step button');
        (stepButtons[2] as HTMLButtonElement).click();
        fixture.detectChanges();

        expect(fixture.componentInstance.current()).toBe(2);
    });

    it('should sync step status from a Reactive Forms control', () => {
        const ctrl1 = new FormControl('', Validators.required);
        const ctrl2 = new FormControl('', Validators.required);

        fixture.componentRef.setInput('steps', [
            { title: 'Step 1', form: ctrl1 },
            { title: 'Step 2', form: ctrl2 },
        ]);
        fixture.componentRef.setInput('current', 0);
        fixture.detectChanges();

        const stepEls = fixture.nativeElement.querySelectorAll('pi-step');
        expect(stepEls[0].querySelector('[aria-current="step"]')).toBeTruthy();

        ctrl1.markAsTouched();
        fixture.detectChanges();
        expect(stepEls[0].textContent).toContain('Step 1');
        expect(stepEls[0].querySelector('.text-pi-error')).toBeTruthy();

        ctrl1.setValue('valid');
        fixture.componentRef.setInput('current', 1);
        fixture.detectChanges();
        expect(stepEls[0].querySelector('.text-pi-error')).toBeFalsy();
    });
});
