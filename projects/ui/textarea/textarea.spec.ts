import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTextareaComponent } from './textarea';

describe('PiTextareaComponent', () => {
    let fixture: ComponentFixture<PiTextareaComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTextareaComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTextareaComponent);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render character counter when showCount is enabled', () => {
        fixture.componentRef.setInput('showCount', true);
        fixture.componentRef.setInput('maxLength', 100);
        fixture.componentRef.setInput('value', 'Hello');
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('5 / 100');
    });
});
