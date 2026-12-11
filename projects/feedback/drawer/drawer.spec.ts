import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiDrawer } from './drawer';

describe('PiDrawer', () => {
    let fixture: ComponentFixture<PiDrawer>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiDrawer],
        }).compileComponents();

        fixture = TestBed.createComponent(PiDrawer);
        fixture.componentRef.setInput('title', 'Details');
        fixture.componentRef.setInput('open', true);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Details');
    });
});
