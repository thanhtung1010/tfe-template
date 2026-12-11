import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TypographyComponent } from './typography';

@Component({
    imports: [TypographyComponent],
    template: `
        <h2 pi-typography variant="h2" color="highlight" weight="bold">Display Heading</h2>
        <span pi-text copyable="pnpm add pi">pnpm add pi</span>
        <p pi-text [ellipsis]="true">Single line truncated copy</p>
    `,
})
class TypographyHostComponent {}

describe('TypographyComponent', () => {
    it('should render heading scale, semantic color, copyable button, and ellipsis classes', async () => {
        await TestBed.configureTestingModule({
            imports: [TypographyHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(TypographyHostComponent);
        fixture.detectChanges();

        const heading = fixture.nativeElement.querySelector('h2') as HTMLElement;
        expect(heading.textContent).toContain('Display Heading');
        expect(heading.className).toContain('text-pi-highlight');
        expect(heading.className).toContain('font-bold');

        const copyBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Copy text"]'
        ) as HTMLButtonElement;
        expect(copyBtn).toBeTruthy();

        const paragraphSpan = fixture.nativeElement.querySelector('p > span') as HTMLElement;
        expect(paragraphSpan.className).toContain('text-ellipsis');
        expect(paragraphSpan.className).toContain('overflow-hidden');
    });
});
