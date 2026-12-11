import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TagComponent } from './tag';

@Component({
    imports: [TagComponent],
    template: `<pi-tag variant="primary" bordered>Design</pi-tag>`,
})
class TestTagHostComponent {}

describe('TagComponent', () => {
    let fixture: ComponentFixture<TagComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TagComponent, TestTagHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TagComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render projected label content', () => {
        const hostFixture = TestBed.createComponent(TestTagHostComponent);
        hostFixture.detectChanges();

        expect(hostFixture.nativeElement.textContent).toContain('Design');
    });

    it('should toggle checked model when checkable and clicked', () => {
        fixture.componentRef.setInput('checkable', true);
        fixture.detectChanges();

        const el = fixture.nativeElement.querySelector('[role="checkbox"]') as HTMLElement;
        expect(fixture.componentInstance.checked()).toBe(false);
        el.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.checked()).toBe(true);
    });

    it('should hide tag and emit closed when close button is clicked', () => {
        const closedSpy = vi.fn();
        fixture.componentInstance.closed.subscribe(closedSpy);
        fixture.componentRef.setInput('closable', true);
        fixture.detectChanges();

        const closeBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Remove tag"]'
        ) as HTMLButtonElement;
        closeBtn.click();
        fixture.detectChanges();

        expect(closedSpy).toHaveBeenCalledTimes(1);
        expect(fixture.nativeElement.querySelector('span')).toBeNull();
    });

    it('should not toggle or close when disabled', () => {
        const closedSpy = vi.fn();
        fixture.componentInstance.closed.subscribe(closedSpy);
        fixture.componentRef.setInput('checkable', true);
        fixture.componentRef.setInput('closable', true);
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        const el = fixture.nativeElement.querySelector('[role="checkbox"]') as HTMLElement;
        el.click();
        expect(fixture.componentInstance.checked()).toBe(false);

        const closeBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Remove tag"]'
        ) as HTMLButtonElement;
        closeBtn.click();
        expect(closedSpy).not.toHaveBeenCalled();
    });
});
