import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTree } from './tree';

describe('PiTree', () => {
    let fixture: ComponentFixture<PiTree>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTree],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTree);
        fixture.componentRef.setInput('nodes', [{ key: 'root', title: 'projects' }]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('projects');
    });
});
