import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonComponent } from './skeleton';
import { SkeletonAvatarComponent } from './skeleton-avatar';
import { SkeletonButtonComponent } from './skeleton-button';
import { SkeletonInputComponent } from './skeleton-input';

@Component({
    imports: [SkeletonComponent],
    template: `
        <pi-skeleton [loading]="false">
            <p class="loaded-text">Loaded content</p>
        </pi-skeleton>
    `,
})
class SkeletonLoadedHostComponent {}

describe('SkeletonComponent', () => {
    let fixture: ComponentFixture<SkeletonComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                SkeletonComponent,
                SkeletonAvatarComponent,
                SkeletonButtonComponent,
                SkeletonInputComponent,
                SkeletonLoadedHostComponent,
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(SkeletonComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render placeholder rows and active shimmer class', () => {
        fixture.componentRef.setInput('rows', 4);
        fixture.componentRef.setInput('active', true);
        fixture.componentRef.setInput('avatar', true);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
    });

    it('should render projected content when loading is false', () => {
        const hostFixture = TestBed.createComponent(SkeletonLoadedHostComponent);
        hostFixture.detectChanges();

        expect(hostFixture.nativeElement.querySelector('.loaded-text')?.textContent).toContain(
            'Loaded content'
        );
    });
});
