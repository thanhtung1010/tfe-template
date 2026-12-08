import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiPopconfirm } from './popconfirm';

@Component({
    imports: [PiPopconfirm],
    template: `<pi-popconfirm title="Delete?"><button type="button">Delete</button></pi-popconfirm>`,
})
class TestHostComponent {}

describe('PiPopconfirm', () => {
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
        expect(fixture.nativeElement.textContent).toContain('Delete');
    });
});
