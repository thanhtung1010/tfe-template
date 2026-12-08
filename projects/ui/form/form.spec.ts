import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiForm } from './form';
import { PiFormItem } from './form-item';

@Component({
    imports: [PiForm, PiFormItem],
    template: `<pi-form><pi-form-item label="Name" required>Input</pi-form-item></pi-form>`,
})
class TestHostComponent {}

describe('PiForm', () => {
    let fixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TestHostComponent);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Name');
    });
});
