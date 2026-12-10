import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination';

describe('PaginationComponent', () => {
    let fixture: ComponentFixture<PaginationComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PaginationComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PaginationComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render non-interactive ellipsis indicator between page numbers', () => {
        fixture.componentRef.setInput('total', 240);
        fixture.componentRef.setInput('pageSize', 20);
        fixture.componentRef.setInput('page', 1);
        fixture.detectChanges();

        const ellipsis = fixture.nativeElement.querySelector('span[aria-hidden="true"]') as HTMLSpanElement;
        expect(ellipsis).toBeTruthy();
        expect(ellipsis.textContent?.trim()).toBe('...');
    });

    it('should render total range text and editable page/limit comboboxes', () => {
        fixture.componentRef.setInput('total', 240);
        fixture.componentRef.setInput('pageSize', 20);
        fixture.componentRef.setInput('showTotal', true);
        fixture.componentRef.setInput('showSizeChanger', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('1–20 of 240');
        expect(fixture.nativeElement.querySelector('input[aria-label="Current page"]')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('input[aria-label="Items per page"]')).toBeTruthy();
    });
});
