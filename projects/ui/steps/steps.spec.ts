import { ComponentFixture, TestBed } from '@angular/core/testing';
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
});
