import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiUpload } from './upload';

describe('PiUpload', () => {
    let fixture: ComponentFixture<PiUpload>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiUpload],
        }).compileComponents();

        fixture = TestBed.createComponent(PiUpload);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Upload File');
    });
});
