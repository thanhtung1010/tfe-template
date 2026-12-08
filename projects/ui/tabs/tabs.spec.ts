import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTabPane } from './tab-pane';
import { PiTabs } from './tabs';

@Component({
    imports: [PiTabs, PiTabPane],
    template: `
        <pi-tabs>
            <pi-tab-pane key="one" label="One">Panel One</pi-tab-pane>
            <pi-tab-pane key="two" label="Two">Panel Two</pi-tab-pane>
        </pi-tabs>
    `,
})
class TestHostComponent {}

describe('PiTabs', () => {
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
        expect(fixture.nativeElement.textContent).toContain('Panel One');
    });
});
