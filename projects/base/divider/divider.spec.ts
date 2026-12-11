import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DividerComponent } from './divider';

describe('DividerComponent', () => {
    let fixture: ComponentFixture<DividerComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DividerComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(DividerComponent);
    });

    it('should create', () => {
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.getAttribute('role')).toBe('separator');
        expect(fixture.nativeElement.getAttribute('aria-orientation')).toBe('horizontal');
    });

    it('should render label text and apply orientation and plain classes', () => {
        fixture.componentRef.setInput('text', 'Section Title');
        fixture.componentRef.setInput('orientation', 'left');
        fixture.componentRef.setInput('plain', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Section Title');
        expect(fixture.nativeElement.querySelector('.w-12')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('.text-pi-text-secondary')).toBeTruthy();
    });

    it('should support dashed shorthand and vertical orientation', () => {
        fixture.componentRef.setInput('dashed', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.border-dashed')).toBeTruthy();

        fixture.componentRef.setInput('type', 'vertical');
        fixture.detectChanges();
        expect(fixture.nativeElement.getAttribute('aria-orientation')).toBe('vertical');
        expect(fixture.nativeElement.className).toContain('inline-flex');
    });
});
