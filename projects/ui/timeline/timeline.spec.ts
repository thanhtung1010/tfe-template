import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTimeline } from './timeline';

describe('PiTimeline', () => {
    let fixture: ComponentFixture<PiTimeline>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTimeline],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTimeline);
        fixture.componentRef.setInput('items', [
            { title: 'Build started', timestamp: '10:00 AM', tone: 'primary' },
        ]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Build started');
    });
});
