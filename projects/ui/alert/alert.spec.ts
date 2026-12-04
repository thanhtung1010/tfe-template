import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertComponent } from './alert';

describe('AlertComponent', () => {
    let fixture: ComponentFixture<AlertComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AlertComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(AlertComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render title, description, and icon when showIcon is enabled', () => {
        fixture.componentRef.setInput('type', 'success');
        fixture.componentRef.setInput('title', 'Saved');
        fixture.componentRef.setInput('description', 'Your changes are live.');
        fixture.componentRef.setInput('showIcon', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Saved');
        expect(fixture.nativeElement.textContent).toContain('Your changes are live.');
        expect(fixture.nativeElement.querySelector('pi-svg-loader')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
    });

    it('should hide alert and emit closed when close button is clicked', () => {
        const closedSpy = vi.fn();
        fixture.componentInstance.closed.subscribe(closedSpy);
        fixture.componentRef.setInput('type', 'error');
        fixture.componentRef.setInput('title', 'Failure');
        fixture.componentRef.setInput('closable', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();

        const closeBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Close alert"]'
        ) as HTMLButtonElement;
        closeBtn.click();
        fixture.detectChanges();

        expect(closedSpy).toHaveBeenCalledTimes(1);
        expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    });
});
