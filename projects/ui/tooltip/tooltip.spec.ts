import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTooltip } from './tooltip';

@Component({
    imports: [PiTooltip],
    template: `<pi-tooltip text="Help info"><button type="button">Hover</button></pi-tooltip>`,
})
class TestHostComponent {}

describe('PiTooltip', () => {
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
        expect(fixture.nativeElement.textContent).toContain('Hover');
    });
});
