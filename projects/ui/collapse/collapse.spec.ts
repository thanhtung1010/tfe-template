import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiCollapse } from './collapse';
import { PiCollapsePanel } from './collapse-panel';

@Component({
    imports: [PiCollapse, PiCollapsePanel],
    template: `
        <pi-collapse [activeKeys]="['1']">
            <pi-collapse-panel key="1" header="First">Content 1</pi-collapse-panel>
        </pi-collapse>
    `,
})
class TestHostComponent {}

describe('PiCollapse', () => {
    let fixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TestHostComponent);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Content 1');
    });
});
