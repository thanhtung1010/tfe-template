import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiAnchor } from './anchor';

describe('PiAnchor', () => {
    let fixture: ComponentFixture<PiAnchor>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiAnchor],
        }).compileComponents();

        fixture = TestBed.createComponent(PiAnchor);
        fixture.componentRef.setInput('items', [
            { key: 'overview', title: 'Overview', href: '#overview' },
            { key: 'api', title: 'API', href: '#api' },
        ]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Overview');
    });
});
