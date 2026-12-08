import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiDatePicker } from './date-picker';

describe('PiDatePicker', () => {
    let fixture: ComponentFixture<PiDatePicker>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiDatePicker],
        }).compileComponents();

        fixture = TestBed.createComponent(PiDatePicker);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Select date');
    });
});
