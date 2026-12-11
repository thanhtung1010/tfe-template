import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiCheckbox } from './checkbox';
import { PiCheckboxGroup } from './checkbox-group';

@Component({
    imports: [PiCheckbox, ReactiveFormsModule],
    template: `<pi-checkbox [formControl]="control">Accept terms</pi-checkbox>`,
})
class ReactiveCheckboxHostComponent {
    readonly control = new FormControl(false, { nonNullable: true });
}

@Component({
    imports: [PiCheckbox, PiCheckboxGroup, ReactiveFormsModule],
    template: `
        <pi-checkbox-group [formControl]="groupControl">
            <pi-checkbox value="angular">Angular</pi-checkbox>
            <pi-checkbox value="signals">Signals</pi-checkbox>
        </pi-checkbox-group>
    `,
})
class ReactiveCheckboxGroupHostComponent {
    readonly groupControl = new FormControl<ReadonlyArray<string>>(['angular'], {
        nonNullable: true,
    });
}

describe('PiCheckbox', () => {
    it('should create and toggle checked model on click', async () => {
        await TestBed.configureTestingModule({
            imports: [PiCheckbox],
        }).compileComponents();

        const fixture: ComponentFixture<PiCheckbox> = TestBed.createComponent(PiCheckbox);
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
        expect(inputEl).toBeTruthy();
        expect(fixture.componentInstance.checked()).toBe(false);

        inputEl.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.checked()).toBe(true);
    });

    it('should support ControlValueAccessor for single checkbox', async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveCheckboxHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(ReactiveCheckboxHostComponent);
        fixture.detectChanges();

        const inputEl = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
        inputEl.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.control.value).toBe(true);
    });

    it('should support PiCheckboxGroup array selection with Reactive Forms', async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveCheckboxGroupHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(ReactiveCheckboxGroupHostComponent);
        fixture.detectChanges();

        const inputs = fixture.nativeElement.querySelectorAll(
            'input[type="checkbox"]'
        ) as NodeListOf<HTMLInputElement>;
        expect(inputs[0].checked).toBe(true);
        expect(inputs[1].checked).toBe(false);

        inputs[1].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.groupControl.value).toEqual(['angular', 'signals']);
    });
});
