import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiRadio } from './radio';
import { PiRadioGroup } from './radio-group';

@Component({
    imports: [PiRadio, PiRadioGroup, ReactiveFormsModule],
    template: `
        <pi-radio-group [formControl]="control">
            <pi-radio value="free">Free</pi-radio>
            <pi-radio value="pro">Pro</pi-radio>
        </pi-radio-group>
    `,
})
class ReactiveRadioHostComponent {
    readonly control = new FormControl<string | null>('free');
}

describe('PiRadio', () => {
    it('should create and update PiRadioGroup via ControlValueAccessor', async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveRadioHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(ReactiveRadioHostComponent);
        fixture.detectChanges();

        const inputs = fixture.nativeElement.querySelectorAll(
            'input[type="radio"]'
        ) as NodeListOf<HTMLInputElement>;
        expect(inputs.length).toBe(2);
        expect(inputs[0].checked).toBe(true);
        expect(inputs[1].checked).toBe(false);

        inputs[1].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.control.value).toBe('pro');
        expect(inputs[1].checked).toBe(true);
    });
});
