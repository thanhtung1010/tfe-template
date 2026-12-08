import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { SplitterComponent, SplitterPanelComponent } from 'pi/splitter';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-splitter-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, SplitterComponent, SplitterPanelComponent],
    templateUrl: './splitter-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class SplitterDemoPageComponent {
    protected readonly horizontalSizes = signal<readonly number[]>([40, 60]);

    protected readonly horizontalReadout = computed(() => {
        const s = this.horizontalSizes();
        const a = Math.round(s[0] ?? 40);
        const b = Math.round(s[1] ?? 60);
        return `${a}% · ${b}%`;
    });

    protected readonly basicHtml = `<pi-splitter layout="horizontal" (resize)="onHorizontalResize($event)">
    <pi-splitter-panel [size]="40" [min]="20">Pane A</pi-splitter-panel>
    <pi-splitter-panel [size]="60" [min]="20">Pane B</pi-splitter-panel>
</pi-splitter>`;

    protected readonly nestedHtml = `<pi-splitter layout="horizontal">
    <pi-splitter-panel [size]="30" min="160px" max="320px">Explorer</pi-splitter-panel>
    <pi-splitter-panel [size]="70">
        <pi-splitter layout="vertical">
            <pi-splitter-panel [size]="62">Editor</pi-splitter-panel>
            <pi-splitter-panel [size]="38" min="72px">Terminal</pi-splitter-panel>
        </pi-splitter>
    </pi-splitter-panel>
</pi-splitter>`;

    protected readonly collapsibleHtml = `<pi-splitter layout="horizontal">
    <pi-splitter-panel [size]="35" collapsible>Sidebar</pi-splitter-panel>
    <pi-splitter-panel [size]="65" collapsible>Workspace</pi-splitter-panel>
</pi-splitter>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'layout',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'Split axis direction for child panels.',
        },
        {
            name: 'size',
            kind: 'model',
            type: 'number | string | undefined',
            defaultValue: 'auto',
            description: 'Panel size in % or px (two-way model signal).',
        },
        {
            name: 'min / max',
            kind: 'input',
            type: 'number | string | undefined',
            defaultValue: 'undefined',
            description: 'Minimum and maximum resize bounds (% or px).',
        },
        {
            name: 'collapsible',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Renders quick-collapse arrow buttons on the resize bar.',
        },
        {
            name: 'resizable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'Enables or locks pointer & keyboard drag resizing.',
        },
        {
            name: 'resize / resizeEnd',
            kind: 'output',
            type: 'readonly number[]',
            defaultValue: '—',
            description: 'Emits panel percentages during and after dragging.',
        },
    ];

    protected onHorizontalResize(sizes: readonly number[]): void {
        this.horizontalSizes.set(sizes);
    }
}
