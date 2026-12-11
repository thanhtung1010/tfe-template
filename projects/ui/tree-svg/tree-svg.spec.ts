import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTreeSvgComponent } from './tree-svg';

describe('PiTreeSvgComponent', () => {
    let component: PiTreeSvgComponent;
    let fixture: ComponentFixture<PiTreeSvgComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTreeSvgComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTreeSvgComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
