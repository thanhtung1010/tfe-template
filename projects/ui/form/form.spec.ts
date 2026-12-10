import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PiForm } from './form';
import { PiFormFieldComponent } from './form-field';

@Component({
    imports: [ReactiveFormsModule, PiForm, PiFormFieldComponent],
    template: `
        <pi-form>
            <pi-form-field label="Email" hint="Work email">
                <input [formControl]="ctrl" />
            </pi-form-field>
        </pi-form>
    `,
})
class TestHostComponent {
    readonly ctrl = new FormControl('', [Validators.required, Validators.email]);
}

describe('PiForm & PiFormFieldComponent', () => {
    let fixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TestHostComponent);
        fixture.detectChanges();
    });

    it('should create and display label, required marker, and hint', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Email');
        expect(fixture.nativeElement.textContent).toContain('*');
        expect(fixture.nativeElement.textContent).toContain('Work email');
    });

    it('should display validation error when touched and invalid', () => {
        fixture.componentInstance.ctrl.markAsTouched();
        fixture.detectChanges();

        const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
        expect(alert).toBeTruthy();
        expect(alert.textContent).toContain('This field is required.');
    });
});
