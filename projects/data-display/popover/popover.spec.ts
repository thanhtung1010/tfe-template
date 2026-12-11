import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiPopover } from './popover';

@Component({
    imports: [PiPopover],
    template: `<pi-popover title="Info" content="Details"><button type="button">Open</button></pi-popover>`,
})
class TestHostComponent {}

describe('PiPopover', () => {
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
        expect(fixture.nativeElement.textContent).toContain('Open');
    });
});
