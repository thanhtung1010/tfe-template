import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiMenu } from './menu';

describe('PiMenu', () => {
    let fixture: ComponentFixture<PiMenu>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiMenu],
        }).compileComponents();

        fixture = TestBed.createComponent(PiMenu);
        fixture.componentRef.setInput('items', [{ key: 'home', label: 'Overview' }]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Overview');
    });
});
