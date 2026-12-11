import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FloatButtonComponent } from './float-button';
import { FloatButtonGroupComponent } from './float-button-group';

@Component({
    imports: [FloatButtonComponent, FloatButtonGroupComponent],
    template: `
        <pi-float-button icon="plus" type="primary" shape="square" [badge]="5" tooltip="Notifications" />
        <pi-float-button-group [(open)]="groupOpen">
            <pi-float-button icon="file-text" size="sm" tooltip="Docs" />
        </pi-float-button-group>
    `,
})
class FloatButtonHostComponent {
    groupOpen = false;
}

describe('FloatButtonComponent & FloatButtonGroupComponent', () => {
    it('should render float button with badge, 4px height scale, and toggle speed-dial group', async () => {
        await TestBed.configureTestingModule({
            imports: [FloatButtonHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(FloatButtonHostComponent);
        fixture.detectChanges();

        const buttons = fixture.nativeElement.querySelectorAll('button');
        expect(buttons.length).toBe(2);
        expect(buttons[0].className).toContain('size-10');
        expect(buttons[0].className).toContain('rounded-pi-lg');
        expect(fixture.nativeElement.textContent).toContain('5');

        // Expand speed dial group
        buttons[1].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.groupOpen).toBe(true);
        const expandedButtons = fixture.nativeElement.querySelectorAll('button');
        expect(expandedButtons.length).toBe(3);
        expect(expandedButtons[1].className).toContain('size-9');
    });
});
