import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProgressComponent } from './progress';

describe('ProgressComponent', () => {
    let fixture: ComponentFixture<ProgressComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ProgressComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ProgressComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should clamp percent between 0 and 100', () => {
        fixture.componentRef.setInput('percent', 150);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('100');

        fixture.componentRef.setInput('percent', -25);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('0');
    });

    it('should render circular SVG ring and status icon for success', () => {
        fixture.componentRef.setInput('type', 'circle');
        fixture.componentRef.setInput('size', 'md');
        fixture.componentRef.setInput('status', 'success');
        fixture.componentRef.setInput('percent', 100);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('svg')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('pi-svg-loader')).toBeTruthy();
    });
});
