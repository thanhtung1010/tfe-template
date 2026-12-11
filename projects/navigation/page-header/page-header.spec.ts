import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageHeaderComponent } from './page-header';

describe('PageHeaderComponent', () => {
    let fixture: ComponentFixture<PageHeaderComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PageHeaderComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PageHeaderComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render title, subTitle, and emit backClick when back button is clicked', () => {
        const backSpy = vi.fn();
        fixture.componentInstance.backClick.subscribe(backSpy);
        fixture.componentRef.setInput('title', 'Workspace Settings');
        fixture.componentRef.setInput('subTitle', 'Manage environment configuration.');
        fixture.componentRef.setInput('showBack', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Workspace Settings');
        expect(fixture.nativeElement.textContent).toContain('Manage environment configuration.');

        const backBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Go back"]'
        ) as HTMLButtonElement;
        expect(backBtn).toBeTruthy();
        backBtn.click();

        expect(backSpy).toHaveBeenCalledTimes(1);
    });
});
