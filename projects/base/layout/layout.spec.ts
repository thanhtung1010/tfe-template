import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ContentComponent } from './content';
import { FooterComponent } from './footer';
import { HeaderComponent } from './header';
import { LayoutComponent } from './layout';
import { SiderComponent } from './sider';

@Component({
    imports: [LayoutComponent, HeaderComponent, SiderComponent, ContentComponent, FooterComponent],
    template: `
        <pi-layout>
            <pi-header>Header</pi-header>
            <pi-layout>
                <pi-sider collapsible [(collapsed)]="collapsed" [width]="240" [collapsedWidth]="64">
                    Sider
                </pi-sider>
                <pi-content>Content</pi-content>
            </pi-layout>
            <pi-footer>Footer</pi-footer>
        </pi-layout>
    `,
})
class LayoutHostComponent {
    collapsed = false;
}

describe('LayoutComponent', () => {
    it('should create and auto-detect sider direction & collapse state', async () => {
        await TestBed.configureTestingModule({
            imports: [LayoutHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(LayoutHostComponent);
        fixture.detectChanges();

        const layouts = fixture.nativeElement.querySelectorAll('pi-layout') as NodeListOf<HTMLElement>;
        expect(layouts.length).toBe(2);
        expect(layouts[0].className).toContain('flex-col');
        expect(layouts[1].className).toContain('flex-row');

        const sider = fixture.nativeElement.querySelector('pi-sider') as HTMLElement;
        expect(sider.style.width).toBe('240px');

        const toggleBtn = sider.querySelector('button') as HTMLButtonElement;
        toggleBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.collapsed).toBe(true);
        expect(sider.style.width).toBe('64px');
    });
});
