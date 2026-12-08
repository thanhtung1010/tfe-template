import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResultComponent } from './result';

@Component({
    imports: [ResultComponent],
    template: `
        <pi-result status="success" title="Done" subTitle="Operation finished.">
            <button piResultExtra type="button" class="action-btn">Continue</button>
        </pi-result>
    `,
})
class ResultHostComponent {}

describe('ResultComponent', () => {
    let fixture: ComponentFixture<ResultComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ResultComponent, ResultHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ResultComponent);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render 404 status badge when status is 404', () => {
        fixture.componentRef.setInput('status', '404');
        fixture.componentRef.setInput('title', 'Page Not Found');
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('404');
        expect(fixture.nativeElement.textContent).toContain('Page Not Found');
    });

    it('should project [piResultExtra] action buttons', () => {
        const hostFixture = TestBed.createComponent(ResultHostComponent);
        hostFixture.detectChanges();

        expect(hostFixture.nativeElement.querySelector('.action-btn')?.textContent).toContain(
            'Continue'
        );
    });
});
