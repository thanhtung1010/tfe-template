import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiModal } from './modal';

describe('PiModal', () => {
    let fixture: ComponentFixture<PiModal>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiModal],
        }).compileComponents();

        fixture = TestBed.createComponent(PiModal);
        fixture.componentRef.setInput('title', 'Confirm');
        fixture.componentRef.setInput('open', true);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Confirm');
    });
});
