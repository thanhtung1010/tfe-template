import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SvgLoaderComponent } from './svg-loader';
import { SvgLoaderService } from './svg-loader.service';
import { providePiSvgLoader } from './svg-loader.tokens';

describe('SvgLoaderComponent', () => {
    let fixture: ComponentFixture<SvgLoaderComponent>;
    let service: SvgLoaderService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SvgLoaderComponent],
            providers: [
                providePiSvgLoader({
                    defaultSize: 20,
                    symbolPrefix: 'icon-',
                    icons: {
                        'inline-star': '<svg viewBox="0 0 24 24"><path d="M12 2l2 7h7l-5.5 4 2 7-5.5-4-5.5 4 2-7L3 9h7z"/></svg>',
                    },
                }),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(SvgLoaderComponent);
        service = TestBed.inject(SvgLoaderService);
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

    it('should render sanitized inline registered icons and expose label accessibility', () => {
        fixture.componentRef.setInput('name', 'inline-star');
        fixture.componentRef.setInput('label', 'Star icon');
        fixture.componentRef.setInput('size', 28);
        fixture.componentRef.setInput('spin', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('svg')).toBeTruthy();
        expect(fixture.nativeElement.getAttribute('role')).toBe('img');
        expect(fixture.nativeElement.getAttribute('aria-label')).toBe('Star icon');
        expect(fixture.nativeElement.style.width).toBe('28px');
        expect(fixture.nativeElement.className).toContain('animate-spin');
    });

    it('should strip unsafe script tags when registering icons', () => {
        service.registerIcon(
            'xss-test',
            '<svg viewBox="0 0 24 24"><script>alert(1)</script><path onload="alert(2)" d="M0 0h24v24H0z"/></svg>'
        );

        const sanitized = service.getInlineIcon('xss-test') ?? '';
        expect(sanitized).not.toContain('<script');
        expect(sanitized).not.toContain('onload');
    });
});
