import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiSegmented } from './segmented';

describe('PiSegmented', () => {
    let fixture: ComponentFixture<PiSegmented>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiSegmented],
        }).compileComponents();

        fixture = TestBed.createComponent(PiSegmented);
        fixture.componentRef.setInput('options', [
            { value: 'day', label: 'Daily' },
            { value: 'week', label: 'Weekly' },
        ]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Daily');
    });
});
