import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiDescriptions } from './descriptions';

describe('PiDescriptions', () => {
    let fixture: ComponentFixture<PiDescriptions>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiDescriptions],
        }).compileComponents();

        fixture = TestBed.createComponent(PiDescriptions);
        fixture.componentRef.setInput('items', [{ label: 'Name', value: 'Pi UI' }]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Pi UI');
    });
});
