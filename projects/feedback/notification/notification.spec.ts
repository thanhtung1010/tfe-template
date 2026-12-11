import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiNotificationContainer } from './notification-container';
import { PiNotificationService } from './notification.service';

describe('PiNotificationContainer', () => {
    let fixture: ComponentFixture<PiNotificationContainer>;
    let service: PiNotificationService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiNotificationContainer],
        }).compileComponents();

        service = TestBed.inject(PiNotificationService);
        fixture = TestBed.createComponent(PiNotificationContainer);
        service.info('Update ready', 'Reload to apply.');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Update ready');
    });
});
