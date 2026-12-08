import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DividerComponent } from 'pi/divider';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-divider-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, DividerComponent],
    templateUrl: './divider-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DividerDemoPageComponent {
    protected readonly variantsHtml = `<pi-divider />
<pi-divider variant="dashed" />
<pi-divider variant="dotted" />`;

    protected readonly labelsHtml = `<pi-divider text="Left Text" orientation="left" />
<pi-divider text="Center Text" orientation="center" />
<pi-divider text="Right Text" orientation="right" />
<pi-divider text="Plain Text (Secondary)" plain />`;

    protected readonly verticalHtml = `<div class="flex items-center gap-3">
    <span>Text</span>
    <pi-divider type="vertical" />
    <button type="button">Link</button>
    <pi-divider type="vertical" />
    <button type="button">Action</button>
</div>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'type',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'Axis orientation of the divider.',
        },
        {
            name: 'variant',
            kind: 'input',
            type: "'solid' | 'dashed' | 'dotted'",
            defaultValue: "'solid'",
            description: 'Border stroke pattern preset.',
        },
        {
            name: 'orientation',
            kind: 'input',
            type: "'left' | 'center' | 'right'",
            defaultValue: "'center'",
            description: 'Label alignment along horizontal line.',
        },
        {
            name: 'text',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Optional label text inside divider.',
        },
        {
            name: 'plain',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Renders label in regular secondary ink.',
        },
        {
            name: 'dashed',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Shorthand alias for variant="dashed".',
        },
    ];
}
