import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconComponent } from './icon';
import { IconService } from './icon.service';
import { providePiIcon } from './icon.tokens';

describe('IconComponent', () => {
    let fixture: ComponentFixture<IconComponent>;
    let service: IconService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [IconComponent],
            providers: [
                providePiIcon({
                    defaultSize: 20,
                    symbolPrefix: 'icon-',
                }),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(IconComponent);
        service = TestBed.inject(IconService);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render sprite <use> with configured symbol prefix', () => {
        fixture.componentRef.setInput('name', 'rocket');
        fixture.detectChanges();

        const useEl = fixture.nativeElement.querySelector('use');
        expect(useEl?.getAttribute('href')).toBe('#icon-rocket');
        expect(fixture.nativeElement.style.width).toBe('20px');
        expect(fixture.nativeElement.style.height).toBe('20px');
        expect(fixture.nativeElement.getAttribute('aria-hidden')).toBe('true');
    });

    it('should expose label accessibility and transform inputs', () => {
        fixture.componentRef.setInput('name', 'sparkles');
        fixture.componentRef.setInput('label', 'Sparkles icon');
        fixture.componentRef.setInput('size', 28);
        fixture.componentRef.setInput('spin', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('svg')).toBeTruthy();
        expect(fixture.nativeElement.getAttribute('role')).toBe('img');
        expect(fixture.nativeElement.getAttribute('aria-label')).toBe('Sparkles icon');
        expect(fixture.nativeElement.style.width).toBe('28px');
        expect(fixture.nativeElement.className).toContain('animate-spin');
    });

    it('should strip unsafe script tags when sanitizing svg', () => {
        const sanitized = service.sanitizeSvg(
            '<svg viewBox="0 0 24 24"><script>alert(1)</script><path onload="alert(2)" d="M0 0h24v24H0z"/></svg>'
        );

        expect(sanitized).not.toContain('<script');
        expect(sanitized).not.toContain('onload');
    });
});
