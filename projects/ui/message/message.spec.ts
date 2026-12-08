import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiMessageContainer } from './message-container';
import { PiMessageService } from './message.service';

describe('PiMessageContainer', () => {
    let fixture: ComponentFixture<PiMessageContainer>;
    let service: PiMessageService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiMessageContainer],
        }).compileComponents();

        service = TestBed.inject(PiMessageService);
        fixture = TestBed.createComponent(PiMessageContainer);
        service.success('Saved!');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Saved!');
    });
});
