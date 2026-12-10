import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiEditorComponent } from './editor';
import { sanitizeEditorHtml } from './sanitize-html';

describe('PiEditorComponent & sanitizeEditorHtml', () => {
    let fixture: ComponentFixture<PiEditorComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiEditorComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PiEditorComponent);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should strip dangerous tags/attributes while preserving safe formatting', () => {
        const dirty =
            '<img src=x onerror=alert(1)><script>alert(1)</script><p style="color:red" onclick="evil()"><strong>Safe</strong> text</p><span class="pi-text-lg evil-cls">Heading</span>';
        const clean = sanitizeEditorHtml(dirty, true);

        expect(clean).not.toContain('script');
        expect(clean).not.toContain('onerror');
        expect(clean).not.toContain('onclick');
        expect(clean).not.toContain('style=');
        expect(clean).not.toContain('evil-cls');
        expect(clean).toContain('<p><strong>Safe</strong> text</p>');
        expect(clean).toContain('<span class="pi-text-lg">Heading</span>');
    });

    it('should sanitize values passed through writeValue', () => {
        fixture.componentInstance.writeValue('<script>alert(1)</script><p><b>Hello</b></p>');
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('<p><b>Hello</b></p>');
    });
});
