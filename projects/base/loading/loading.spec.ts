import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiLoadingBarComponent } from './loading-bar';
import { PiSkeletonComponent } from './skeleton';
import { PiSpinComponent } from './spin';

describe('pi/loading components', () => {
    it('should create PiSpinComponent', async () => {
        await TestBed.configureTestingModule({
            imports: [PiSpinComponent],
        }).compileComponents();

        const fixture: ComponentFixture<PiSpinComponent> = TestBed.createComponent(PiSpinComponent);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should create PiSkeletonComponent', async () => {
        await TestBed.configureTestingModule({
            imports: [PiSkeletonComponent],
        }).compileComponents();

        const fixture: ComponentFixture<PiSkeletonComponent> =
            TestBed.createComponent(PiSkeletonComponent);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should create PiLoadingBarComponent', async () => {
        await TestBed.configureTestingModule({
            imports: [PiLoadingBarComponent],
        }).compileComponents();

        const fixture: ComponentFixture<PiLoadingBarComponent> =
            TestBed.createComponent(PiLoadingBarComponent);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });
});
