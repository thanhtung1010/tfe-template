import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiSelect } from './select';

describe('PiSelect', () => {
    let fixture: ComponentFixture<PiSelect>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiSelect],
        }).compileComponents();

        fixture = TestBed.createComponent(PiSelect);
        fixture.componentRef.setInput('options', [{ value: 'ng', label: 'Angular' }]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Select...');
    });
});
