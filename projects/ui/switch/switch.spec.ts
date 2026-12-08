import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiSwitch } from './switch';

@Component({
    imports: [PiSwitch, ReactiveFormsModule],
    template: `<pi-switch [formControl]="control">Notifications</pi-switch>`,
})
class ReactiveSwitchHostComponent {
    readonly control = new FormControl(false, { nonNullable: true });
}

describe('PiSwitch', () => {
    it('should create and toggle checked model on click', async () => {
        await TestBed.configureTestingModule({
            imports: [PiSwitch],
        }).compileComponents();

        const fixture: ComponentFixture<PiSwitch> = TestBed.createComponent(PiSwitch);
        fixture.detectChanges();

        const btn = fixture.nativeElement.querySelector('button[role="switch"]') as HTMLButtonElement;
        expect(btn).toBeTruthy();
        expect(btn.getAttribute('aria-checked')).toBe('false');

        btn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.checked()).toBe(true);
        expect(btn.getAttribute('aria-checked')).toBe('true');
    });

    it('should integrate with Reactive Forms via ControlValueAccessor', async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveSwitchHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(ReactiveSwitchHostComponent);
        fixture.detectChanges();

        const btn = fixture.nativeElement.querySelector('button[role="switch"]') as HTMLButtonElement;
        btn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.control.value).toBe(true);
    });
});
