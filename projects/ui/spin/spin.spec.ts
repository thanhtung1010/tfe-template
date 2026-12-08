import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpinComponent } from './spin';

@Component({
    imports: [SpinComponent],
    template: `
        <pi-spin [spinning]="true" overlay tip="Loading content...">
            <div class="sample-body">Card body</div>
        </pi-spin>
    `,
})
class SpinOverlayHostComponent {}

describe('SpinComponent', () => {
    let fixture: ComponentFixture<SpinComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SpinComponent, SpinOverlayHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(SpinComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render spinner and tip label when spinning is true', () => {
        fixture.componentRef.setInput('size', 'lg');
        fixture.componentRef.setInput('tip', 'Loading data...');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
        expect(fixture.nativeElement.querySelector('pi-svg-loader')).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Loading data...');
    });

    it('should hide spinner when spinning is false', () => {
        fixture.componentRef.setInput('spinning', false);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
    });

    it('should render overlay over projected content when overlay is enabled', () => {
        const hostFixture = TestBed.createComponent(SpinOverlayHostComponent);
        hostFixture.detectChanges();

        expect(hostFixture.nativeElement.querySelector('.sample-body')?.textContent).toContain(
            'Card body'
        );
        expect(hostFixture.nativeElement.querySelector('[role="status"]')).toBeTruthy();
    });
});
