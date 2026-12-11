import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiCard } from './card';

describe('PiCard', () => {
    let fixture: ComponentFixture<PiCard>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiCard],
        }).compileComponents();

        fixture = TestBed.createComponent(PiCard);
        fixture.componentRef.setInput('title', 'Summary');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Summary');
    });
});
