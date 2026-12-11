import { TestBed } from '@angular/core/testing';
import { PiOverlayService } from './overlay.service';

describe('PiOverlayService', () => {
    it('should be created', () => {
        const service = TestBed.inject(PiOverlayService);
        expect(service).toBeTruthy();
    });
});
