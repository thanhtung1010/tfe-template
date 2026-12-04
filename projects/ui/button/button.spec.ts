import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonComponent } from './button';

describe('ButtonComponent', () => {
    let fixture: ComponentFixture<ButtonComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ButtonComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ButtonComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should apply primary and size classes', () => {
        fixture.componentRef.setInput('variant', 'primary');
        fixture.componentRef.setInput('size', 'lg');
        fixture.detectChanges();

        const className = fixture.nativeElement.className;
        expect(className).toContain('bg-pi-primary');
        expect(className).toContain('h-10');
    });

    it('should render spinner icon and aria-busy when loading', () => {
        fixture.componentRef.setInput('loading', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.getAttribute('aria-busy')).toBe('true');
        expect(fixture.nativeElement.getAttribute('aria-disabled')).toBe('true');
        expect(fixture.nativeElement.querySelector('pi-svg-loader')).toBeTruthy();
    });

    it('should block click events when disabled', () => {
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        const event = new MouseEvent('click', { cancelable: true });
        fixture.nativeElement.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(true);
    });
});
