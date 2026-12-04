import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { SvgLoaderComponent, SvgLoaderService } from 'pi/svg-loader';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-svg-loader-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, SvgLoaderComponent, ButtonComponent],
    templateUrl: './svg-loader-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SvgLoaderDemoPageComponent {
    private readonly _svgService = inject(SvgLoaderService);

    protected readonly spriteIcons = [
        'home',
        'rocket',
        'heart',
        'star',
        'sun',
        'moon',
        'search',
        'code',
        'copy',
        'check',
        'layers',
        'sparkles',
        'user',
        'mail',
        'lock',
        'bell',
    ] as const;

    protected readonly rotation = signal(0);

    constructor() {
        this._svgService.registerIcon(
            'demo-badge',
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 2 15.09 8.26 22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2Z"/></svg>'
        );
    }

    protected readonly spriteHtml = `<pi-svg-loader name="rocket" [size]="24" />
<pi-svg-loader name="heart" [size]="24" color="var(--pi-error)" />
<pi-svg-loader name="star" [size]="24" color="var(--pi-warning)" />`;

    protected readonly spriteTs = `import { providePiSvgLoader, SvgLoaderComponent } from 'pi/svg-loader';

// app.config.ts
providePiSvgLoader({
    spriteUrls: ['/assets/svg/sprite.svg'],
});`;

    protected readonly inlineHtml = `<pi-svg-loader name="demo-badge" [size]="28" class="text-pi-primary" />
<pi-svg-loader name="sparkles" [size]="28" [spin]="true" class="text-pi-warning" />
<pi-svg-loader name="rocket" [size]="28" [rotate]="rotation()" />`;

    protected readonly inlineTs = `private readonly _svgService = inject(SvgLoaderService);

constructor() {
    this._svgService.registerIcon('demo-badge', '<svg viewBox="0 0 24 24">...</svg>');
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'name',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Registered inline icon key or sprite <symbol> id.',
        },
        {
            name: 'src',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'External SVG URL resolved against configured baseUrl.',
        },
        {
            name: 'size',
            kind: 'input',
            type: 'number | string | undefined',
            defaultValue: "'1em'",
            description: 'Uniform width and height (numbers become px).',
        },
        {
            name: 'width / height',
            kind: 'input',
            type: 'number | string | undefined',
            defaultValue: 'undefined',
            description: 'Independent width/height overrides when non-square.',
        },
        {
            name: 'color',
            kind: 'input',
            type: 'string',
            defaultValue: "'currentColor'",
            description: 'CSS color applied to the host element.',
        },
        {
            name: 'spin',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Applies continuous rotation animation.',
        },
        {
            name: 'rotate',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'Static rotation angle in degrees.',
        },
        {
            name: 'label',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Accessible aria-label (sets role="img"); omitted sets aria-hidden="true".',
        },
    ];

    protected onRotate(): void {
        this.rotation.update((deg) => (deg + 45) % 360);
    }
}
