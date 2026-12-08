import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiDropdown } from './dropdown';

@Component({
    imports: [PiDropdown],
    template: `<pi-dropdown [items]="[{ key: 'edit', label: 'Edit' }]"><button type="button">Menu</button></pi-dropdown>`,
})
class TestHostComponent {}

describe('PiDropdown', () => {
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
        expect(fixture.nativeElement.textContent).toContain('Menu');
    });
});
