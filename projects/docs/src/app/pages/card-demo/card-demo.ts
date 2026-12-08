import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { PiCard, PiCardCoverDirective, PiCardFooterDirective } from 'pi/card';
import { TagComponent } from 'pi/tag';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-card-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiCard, PiCardCoverDirective, PiCardFooterDirective, ButtonComponent, TagComponent],
    templateUrl: './card-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardDemoPageComponent {
    protected readonly code = `<pi-card title="Project Summary" extra="More" hoverable>
    Unified component library built with Angular 22 Signals.
    <div piCardFooter class="flex justify-end gap-2">
        <button pi-button size="sm" variant="primary" type="button">Open</button>
    </div>
</pi-card>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'title', kind: 'input', type: 'string', defaultValue: "''", description: 'Card header title.' },
        { name: 'extra', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional top-right action text.' },
        { name: 'bordered', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Renders outer 1px border.' },
        { name: 'hoverable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Highlights border and shadow on hover.' },
        { name: 'size', kind: 'input', type: "'md' | 'sm'", defaultValue: "'md'", description: 'Padding scale.' },
    ];
}
