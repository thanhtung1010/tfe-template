import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BreadcrumbComponent } from './breadcrumb';
import { IBreadcrumbItem } from './breadcrumb.types';

describe('BreadcrumbComponent', () => {
    let fixture: ComponentFixture<BreadcrumbComponent>;

    const sampleItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', icon: 'pi-home', href: '/' },
        { label: 'Projects', icon: 'pi-folder', href: '/projects' },
        { label: 'UI Library', icon: 'pi-layers', href: '/projects/ui' },
        { label: 'Breadcrumb' },
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [BreadcrumbComponent],
            providers: [provideRouter([])],
        }).compileComponents();

        fixture = TestBed.createComponent(BreadcrumbComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render items and mark the last item as current page', () => {
        fixture.componentRef.setInput('items', sampleItems);
        fixture.detectChanges();

        const current = fixture.nativeElement.querySelector('[aria-current="page"]') as HTMLElement;
        expect(current).toBeTruthy();
        expect(current.textContent).toContain('Breadcrumb');
    });

    it('should collapse middle items when maxItems is set and expand on ellipsis click', () => {
        fixture.componentRef.setInput('items', sampleItems);
        fixture.componentRef.setInput('maxItems', 2);
        fixture.detectChanges();

        const ellipsisBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Show collapsed breadcrumb items"]'
        ) as HTMLButtonElement;
        expect(ellipsisBtn).toBeTruthy();
        expect(fixture.nativeElement.textContent).not.toContain('Projects');

        ellipsisBtn.click();
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Projects');
        expect(fixture.nativeElement.textContent).toContain('UI Library');
    });
});
