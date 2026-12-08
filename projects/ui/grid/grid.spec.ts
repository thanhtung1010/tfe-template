import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColComponent } from './col';
import { RowComponent } from './row';

@Component({
    imports: [RowComponent, ColComponent],
    template: `
        <pi-row [gutter]="[16, 24]" align="middle" justify="between">
            <pi-col [span]="8">First</pi-col>
            <pi-col [span]="8" [offset]="8">Second</pi-col>
            <pi-col [xs]="24" [sm]="12" [md]="{ span: 8, offset: 4 }" [lg]="6" [xl]="4">
                Responsive
            </pi-col>
        </pi-row>
    `,
})
class GridTestHostComponent {}

describe('RowComponent & ColComponent', () => {
    let rowFixture: ComponentFixture<RowComponent>;
    let colFixture: ComponentFixture<ColComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [RowComponent, ColComponent, GridTestHostComponent],
        }).compileComponents();

        rowFixture = TestBed.createComponent(RowComponent);
        colFixture = TestBed.createComponent(ColComponent);
    });

    it('should create', () => {
        rowFixture.detectChanges();
        colFixture.detectChanges();

        expect(rowFixture.componentInstance).toBeTruthy();
        expect(colFixture.componentInstance).toBeTruthy();
        expect(colFixture.nativeElement.className).toContain('block');
        expect(colFixture.nativeElement.className).toContain('col-span-24');
    });

    it('should apply 24-track CSS grid, tuple gutter gaps, offsets, and responsive breakpoint classes', () => {
        const hostFixture = TestBed.createComponent(GridTestHostComponent);
        hostFixture.detectChanges();

        const rowEl = hostFixture.nativeElement.querySelector('pi-row') as HTMLElement;
        expect(rowEl.className).toContain('grid');
        expect(rowEl.className).toContain('[grid-template-columns:repeat(24,minmax(0,1fr))]');
        expect(rowEl.className).toContain('items-center');
        expect(rowEl.className).toContain('justify-between');
        expect(rowEl.style.columnGap).toBe('16px');
        expect(rowEl.style.rowGap).toBe('24px');

        const cols = hostFixture.nativeElement.querySelectorAll('pi-col') as NodeListOf<HTMLElement>;
        expect(cols.length).toBe(3);

        expect(cols[0].className).toContain('block min-w-0 col-span-8');
        expect(cols[0].textContent).toContain('First');

        expect(cols[1].className).toContain('grid min-w-0 grid-cols-subgrid col-span-16');
        expect(cols[1].textContent).toContain('Second');
        const offsetInner = cols[1].querySelector('div') as HTMLElement;
        expect(offsetInner).toBeTruthy();
        expect(offsetInner.className).toContain('col-start-9');

        expect(cols[2].textContent).toContain('Responsive');

        expect(cols[2].className).toContain('col-span-24');
        expect(cols[2].className).toContain('sm:col-span-12');
        expect(cols[2].className).toContain('md:col-span-12');
        expect(cols[2].className).toContain('lg:col-span-10');
        expect(cols[2].className).toContain('xl:col-span-8');
    });
});
