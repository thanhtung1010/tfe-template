import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexComponent } from './flex';

describe('FlexComponent', () => {
    let fixture: ComponentFixture<FlexComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FlexComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(FlexComponent);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should apply default row, stretch, nowrap, and md gap classes', () => {
        const className = fixture.nativeElement.className;
        expect(className).toContain('flex');
        expect(className).toContain('flex-row');
        expect(className).toContain('justify-start');
        expect(className).toContain('items-stretch');
        expect(className).toContain('flex-nowrap');
        expect(className).toContain('gap-4');
    });

    it('should switch direction classes for vertical and reverse inputs', () => {
        fixture.componentRef.setInput('vertical', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.className).toContain('flex-col');

        fixture.componentRef.setInput('reverse', true);
        fixture.detectChanges();
        expect(fixture.nativeElement.className).toContain('flex-col-reverse');
    });

    it('should support space-between justify, align, wrap, and numeric gap style', () => {
        fixture.componentRef.setInput('justify', 'space-between');
        fixture.componentRef.setInput('align', 'center');
        fixture.componentRef.setInput('wrap', 'wrap');
        fixture.componentRef.setInput('gap', 20);
        fixture.detectChanges();

        const el = fixture.nativeElement as HTMLElement;
        expect(el.className).toContain('justify-between');
        expect(el.className).toContain('items-center');
        expect(el.className).toContain('flex-wrap');
        expect(el.style.gap).toBe('20px');
    });
});
