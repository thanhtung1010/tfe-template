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

    it('should create and default to current ISO timestamp after render', () => {
        expect(fixture.componentInstance).toBeTruthy();
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        expect(inputEl).toBeTruthy();
        expect(fixture.componentInstance.value()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should auto-insert colons, clamp 24h time on blur, and emit ISO 8601 string', () => {
        const inputEl = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        inputEl.value = '295965';
        inputEl.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(inputEl.value).toBe('29:59:65');

        inputEl.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(inputEl.value).toBe('23:59:59');
        expect(fixture.componentInstance.value()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });
});
