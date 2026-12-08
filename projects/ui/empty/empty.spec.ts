import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmptyComponent, EmptyIconDirective } from './empty';

@Component({
    imports: [EmptyComponent, EmptyIconDirective],
    template: `
        <pi-empty
            title="No projects found"
            description="Create a new project to get started."
        >
            <button piEmptyAction type="button">Create project</button>
        </pi-empty>
    `,
})
class TestEmptyHostComponent {}

describe('EmptyComponent', () => {
    let fixture: ComponentFixture<EmptyComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [EmptyComponent, TestEmptyHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(EmptyComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render title, description, and projected action', () => {
        const hostFixture = TestBed.createComponent(TestEmptyHostComponent);
        hostFixture.detectChanges();

        expect(hostFixture.nativeElement.textContent).toContain('No projects found');
        expect(hostFixture.nativeElement.textContent).toContain(
            'Create a new project to get started.'
        );
        expect(hostFixture.nativeElement.textContent).toContain('Create project');
    });

    it('should apply compact sizing when variant is compact', () => {
        fixture.componentRef.setInput('variant', 'compact');
        fixture.componentRef.setInput('title', 'No results');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.size-10')).toBeTruthy();
    });
});
