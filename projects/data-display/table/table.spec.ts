import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTable } from './table';

describe('PiTable', () => {
    let fixture: ComponentFixture<PiTable>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTable],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTable);
        fixture.componentRef.setInput('columns', [{ key: 'name', title: 'Name' }]);
        fixture.componentRef.setInput('data', [{ id: '1', name: 'Elena' }]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Elena');
    });
});
