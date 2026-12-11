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

    it('should validate accept and maxSize and skip customRequest for invalid files', async () => {
        let called = false;
        fixture.componentRef.setInput('accept', '.png,image/*');
        fixture.componentRef.setInput('maxSize', 1);
        fixture.componentRef.setInput('customRequest', () => {
            called = true;
        });
        fixture.detectChanges();

        const badFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(badFile);

        const inputEl = fixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
        Object.defineProperty(inputEl, 'files', { value: dataTransfer.files });
        inputEl.dispatchEvent(new Event('change'));
        await fixture.whenStable();
        fixture.detectChanges();

        expect(called).toBe(false);
        expect(fixture.componentInstance.files().length).toBe(1);
        expect(fixture.componentInstance.files()[0].status).toBe('error');
        expect(fixture.componentInstance.files()[0].error).toBe('Unsupported file type');
    });
});
