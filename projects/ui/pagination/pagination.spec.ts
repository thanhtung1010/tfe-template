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

    it('should render ellipsis jump buttons and update page on click', () => {
        fixture.componentRef.setInput('total', 240);
        fixture.componentRef.setInput('pageSize', 20);
        fixture.componentRef.setInput('page', 1);
        fixture.detectChanges();

        const jumpNext = fixture.nativeElement.querySelector(
            'button[aria-label="Next 5 pages"]'
        ) as HTMLButtonElement;
        expect(jumpNext).toBeTruthy();
        expect(jumpNext.textContent?.trim()).toBe('...');

        jumpNext.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.page()).toBe(6);
    });

    it('should render total range text and page-size selector when extended options are enabled', () => {
        fixture.componentRef.setInput('total', 240);
        fixture.componentRef.setInput('pageSize', 20);
        fixture.componentRef.setInput('showTotal', true);
        fixture.componentRef.setInput('showSizeChanger', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Showing 1–20 of 240');
        expect(fixture.nativeElement.querySelector('select[aria-label="Items per page"]')).toBeTruthy();
    });
});
