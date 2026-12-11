import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SplitterComponent } from './splitter';
import { SplitterPanelComponent } from './splitter-panel';

@Component({
    imports: [SplitterComponent, SplitterPanelComponent],
    template: `
        <div class="h-48 w-96">
            <pi-splitter layout="horizontal">
                <pi-splitter-panel [size]="40" collapsible>Pane A</pi-splitter-panel>
                <pi-splitter-panel [size]="60">Pane B</pi-splitter-panel>
            </pi-splitter>
        </div>
    `,
})
class SplitterHostComponent {}

@Component({
    imports: [SplitterComponent, SplitterPanelComponent],
    template: `
        <div class="h-48 w-96">
            <pi-splitter layout="horizontal">
                <pi-splitter-panel [size]="35" collapsible>Pane A</pi-splitter-panel>
                <pi-splitter-panel [size]="65" collapsible>Pane B</pi-splitter-panel>
            </pi-splitter>
        </div>
    `,
})
class DualCollapsibleSplitterHostComponent {}

describe('SplitterComponent', () => {
    it('should create and render panels with interactive resize separator', async () => {
        await TestBed.configureTestingModule({
            imports: [SplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(SplitterHostComponent);
        fixture.detectChanges();

        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        expect(separator).toBeTruthy();
        expect(separator.getAttribute('aria-orientation')).toBe('vertical');
        expect(separator.classList.contains('shrink-0')).toBe(true);

        const collapseBtn = separator.querySelector(
            'button[aria-label="Collapse previous panel"]'
        ) as HTMLButtonElement;
        expect(collapseBtn).toBeTruthy();
        collapseBtn.click();
        fixture.detectChanges();

        expect(separator.getAttribute('aria-valuenow')).toBe('0');

        const restoreBtn = separator.querySelector(
            'button[aria-label="Restore previous panel"]'
        ) as HTMLButtonElement;
        expect(restoreBtn).toBeTruthy();
        restoreBtn.click();
        fixture.detectChanges();

        expect(separator.getAttribute('aria-valuenow')).toBe('40');
    });

    it('should restore saved size on opposite arrow click instead of collapsing the other pane', async () => {
        await TestBed.configureTestingModule({
            imports: [DualCollapsibleSplitterHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(DualCollapsibleSplitterHostComponent);
        fixture.detectChanges();

        const separator = fixture.nativeElement.querySelector('[role="separator"]') as HTMLElement;
        expect(separator.getAttribute('aria-valuenow')).toBe('35');

        // Collapse left pane -> 0 / 100
        (
            separator.querySelector(
                'button[aria-label="Collapse previous panel"]'
            ) as HTMLButtonElement
        ).click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('0');
        expect(separator.querySelector('button[aria-label="Collapse previous panel"]')).toBeNull();

        // Click opposite arrow -> restore left pane to 35 / 65 (not 100 / 0)
        const restorePrevBtn = separator.querySelector(
            'button[aria-label="Restore previous panel"]'
        ) as HTMLButtonElement;
        expect(restorePrevBtn).toBeTruthy();
        restorePrevBtn.click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('35');

        // Both expanded -> collapse right pane -> 100 / 0
        (
            separator.querySelector('button[aria-label="Collapse next panel"]') as HTMLButtonElement
        ).click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('100');
        expect(separator.querySelector('button[aria-label="Collapse next panel"]')).toBeNull();

        // Click opposite arrow -> restore right pane to 35 / 65 (not 0 / 100)
        const restoreNextBtn = separator.querySelector(
            'button[aria-label="Restore next panel"]'
        ) as HTMLButtonElement;
        expect(restoreNextBtn).toBeTruthy();
        restoreNextBtn.click();
        fixture.detectChanges();
        expect(separator.getAttribute('aria-valuenow')).toBe('35');
    });
});
