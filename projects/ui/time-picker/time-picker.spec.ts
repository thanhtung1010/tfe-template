import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTimePicker } from './time-picker';

describe('PiTimePicker', () => {
    let fixture: ComponentFixture<PiTimePicker>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTimePicker],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTimePicker);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Select time');
    });
});
