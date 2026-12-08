import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarComponent } from './avatar';
import { AvatarGroupComponent } from './avatar-group';

@Component({
    imports: [AvatarComponent, AvatarGroupComponent],
    template: `
        <pi-avatar-group [max]="2" size="md">
            <pi-avatar text="JD" />
            <pi-avatar text="AK" />
            <pi-avatar text="MR" />
            <pi-avatar text="TS" />
        </pi-avatar-group>
    `,
})
class TestAvatarGroupHostComponent {}

describe('AvatarComponent', () => {
    let fixture: ComponentFixture<AvatarComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [AvatarComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(AvatarComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render initials when text is provided', () => {
        fixture.componentRef.setInput('text', 'john doe');
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent.trim()).toBe('JO');
    });

    it('should fall back to icon when no src or text is provided', () => {
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('pi-svg-loader')).toBeTruthy();
    });

    it('should fall back to text/icon when image fails to load', () => {
        fixture.componentRef.setInput('src', '/invalid.png');
        fixture.componentRef.setInput('text', 'AK');
        fixture.detectChanges();

        const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
        expect(img).toBeTruthy();
        img.dispatchEvent(new Event('error'));
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('img')).toBeNull();
        expect(fixture.nativeElement.textContent.trim()).toBe('AK');
    });
});

describe('AvatarGroupComponent', () => {
    it('should create and show overflow counter when exceeding max', async () => {
        await TestBed.configureTestingModule({
            imports: [TestAvatarGroupHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(TestAvatarGroupHostComponent);
        fixture.detectChanges();

        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('+2');
    });
});
