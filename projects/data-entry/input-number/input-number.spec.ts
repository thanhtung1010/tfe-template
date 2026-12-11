import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiInputNumber } from './input-number';
import { PiNumberSeparatorPipe } from './number-separator.pipe';

@Component({
    imports: [PiInputNumber, ReactiveFormsModule],
    template: `<pi-input-number [formControl]="control" [min]="0" [max]="10" />`,
})
class ReactiveInputNumberHostComponent {
    readonly control = new FormControl<number | null>(5);
}

describe('PiInputNumber', () => {
    it('should create and increment/decrement value with steppers', async () => {
        await TestBed.configureTestingModule({
            imports: [PiInputNumber],
        }).compileComponents();

        const fixture: ComponentFixture<PiInputNumber> = TestBed.createComponent(PiInputNumber);
        fixture.componentRef.setInput('min', 0);
        fixture.componentRef.setInput('max', 10);
        fixture.componentRef.setInput('step', 2);
        fixture.detectChanges();

        const incBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Increase value"]'
        ) as HTMLButtonElement;
        incBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(2);

        incBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(4);
    });

    it('should clamp value on blur and integrate with Reactive Forms', async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveInputNumberHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(ReactiveInputNumberHostComponent);
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(inputEl.value).toBe('5');

        inputEl.value = '99';
        inputEl.dispatchEvent(new Event('input'));
        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.control.value).toBe(10);
        expect(inputEl.value).toBe('10');
    });

    it('should hide stepper buttons when controlsMode is none and format with separator', async () => {
        await TestBed.configureTestingModule({
            imports: [PiInputNumber],
        }).compileComponents();

        const fixture: ComponentFixture<PiInputNumber> = TestBed.createComponent(PiInputNumber);
        fixture.componentRef.setInput('controlsMode', 'none');
        fixture.componentRef.setInput('separator', true);
        fixture.componentRef.setInput('value', 1250000);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('button').length).toBe(0);
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(inputEl.value).toBe('1,250,000');

        const pipe = new PiNumberSeparatorPipe();
        expect(pipe.transform(1250000.5, ',', '.', 2)).toBe('1,250,000.50');
    });
});
