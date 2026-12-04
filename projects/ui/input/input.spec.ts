import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { InputComponent } from './input';

@Component({
    imports: [InputComponent, ReactiveFormsModule],
    template: `<pi-input [formControl]="control" allowClear />`,
})
class ReactiveHostComponent {
    readonly control = new FormControl('hello');
}

describe('InputComponent', () => {
    it('should create and update model value on input', async () => {
        await TestBed.configureTestingModule({
            imports: [InputComponent],
        }).compileComponents();

        const fixture: ComponentFixture<InputComponent> = TestBed.createComponent(InputComponent);
        fixture.componentRef.setInput('allowClear', true);
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = 'Angular 22';
        inputEl.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('Angular 22');

        const clearBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Clear input"]'
        ) as HTMLButtonElement;
        expect(clearBtn).toBeTruthy();
        clearBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('');
    });

    it('should integrate with Reactive Forms via ControlValueAccessor', async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(ReactiveHostComponent);
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(inputEl.value).toBe('hello');

        inputEl.value = 'updated';
        inputEl.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(fixture.componentInstance.control.value).toBe('updated');

        fixture.componentInstance.control.disable();
        fixture.detectChanges();
        expect(inputEl.disabled).toBe(true);
    });

    it('should toggle password visibility when password button is clicked', async () => {
        await TestBed.configureTestingModule({
            imports: [InputComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(InputComponent);
        fixture.componentRef.setInput('type', 'password');
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(inputEl.type).toBe('password');

        const toggleBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Show password"]'
        ) as HTMLButtonElement;
        toggleBtn.click();
        fixture.detectChanges();

        expect(inputEl.type).toBe('text');
    });
});
