import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BadgeComponent } from './badge';

describe('BadgeComponent', () => {
    let fixture: ComponentFixture<BadgeComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [BadgeComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(BadgeComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should format overflowCount as 99+ when count exceeds overflowCount', () => {
        fixture.componentRef.setInput('count', 120);
        fixture.componentRef.setInput('overflowCount', 99);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent.trim()).toBe('99+');
    });

    it('should hide zero unless showZero is true', () => {
        fixture.componentRef.setInput('count', 0);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent.trim()).toBe('');

        fixture.componentRef.setInput('showZero', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent.trim()).toBe('0');
    });

    it('should render status dot and label in status mode', () => {
        fixture.componentRef.setInput('status', 'success');
        fixture.componentRef.setInput('text', 'Online');
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Online');
    });

    it('should render standalone pill when standalone is true', () => {
        fixture.componentRef.setInput('standalone', true);
        fixture.componentRef.setInput('variant', 'primary');
        fixture.componentRef.setInput('count', 8);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent.trim()).toBe('8');
    });
});
