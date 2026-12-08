import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ColComponent, RowComponent } from 'pi/grid';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IGridBreakpointSpec {
    readonly key: string;
    readonly spanLabel: string;
    readonly viewport: string;
}

interface IGridDemoTile {
    readonly id: number;
    readonly label: string;
    readonly tone: 'primary' | 'sweet';
}

@Component({
    selector: 'docs-grid-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, RowComponent, ColComponent],
    templateUrl: './grid-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class GridDemoPageComponent {
    protected readonly fourCols: readonly IGridDemoTile[] = [
        { id: 1, label: 'col-6', tone: 'primary' },
        { id: 2, label: 'col-6', tone: 'sweet' },
        { id: 3, label: 'col-6', tone: 'primary' },
        { id: 4, label: 'col-6', tone: 'sweet' },
    ];

    protected readonly eightWrappedCols: readonly IGridDemoTile[] = [
        { id: 1, label: 'col-6', tone: 'primary' },
        { id: 2, label: 'col-6', tone: 'sweet' },
        { id: 3, label: 'col-6', tone: 'primary' },
        { id: 4, label: 'col-6', tone: 'sweet' },
        { id: 5, label: 'col-6', tone: 'sweet' },
        { id: 6, label: 'col-6', tone: 'primary' },
        { id: 7, label: 'col-6', tone: 'sweet' },
        { id: 8, label: 'col-6', tone: 'primary' },
    ];

    protected readonly responsiveTiles: readonly IGridDemoTile[] = [
        { id: 1, label: 'Cell 1', tone: 'primary' },
        { id: 2, label: 'Cell 2', tone: 'sweet' },
        { id: 3, label: 'Cell 3', tone: 'primary' },
        { id: 4, label: 'Cell 4', tone: 'sweet' },
        { id: 5, label: 'Cell 5', tone: 'primary' },
        { id: 6, label: 'Cell 6', tone: 'sweet' },
    ];

    protected readonly breakpointSpecs: readonly IGridBreakpointSpec[] = [
        { key: 'xs', spanLabel: 'span 24', viewport: '< 576px' },
        { key: 'sm', spanLabel: 'span 12', viewport: '≥ 576px' },
        { key: 'md', spanLabel: 'span 8', viewport: '≥ 768px' },
        { key: 'lg', spanLabel: 'span 6', viewport: '≥ 992px' },
        { key: 'xl', spanLabel: 'span 4', viewport: '≥ 1200px' },
    ];

    protected readonly basicSplitsHtml = `<pi-row>
    <pi-col [span]="24">col-24 (100%)</pi-col>
</pi-row>

<pi-row [gutter]="8">
    <pi-col [span]="12">col-12</pi-col>
    <pi-col [span]="12">col-12</pi-col>
</pi-row>

<pi-row [gutter]="8">
    <pi-col [span]="8">col-8</pi-col>
    <pi-col [span]="8">col-8</pi-col>
    <pi-col [span]="8">col-8</pi-col>
</pi-row>

<pi-row [gutter]="8">
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
</pi-row>`;

    protected readonly gutterHtml = `<!-- 8px horizontal gutter -->
<pi-row [gutter]="8">
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
</pi-row>

<!-- 16px horizontal + 16px vertical gutter -->
<pi-row [gutter]="[16, 16]">
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
</pi-row>

<!-- 24px horizontal gutter -->
<pi-row [gutter]="24">
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
    <pi-col [span]="6">col-6</pi-col>
</pi-row>`;

    protected readonly offsetResponsiveHtml = `<!-- Column offsets -->
<pi-row [gutter]="12">
    <pi-col [span]="8">span: 8</pi-col>
    <pi-col [span]="8" [offset]="8">span: 8 · offset: 8</pi-col>
</pi-row>

<pi-row [gutter]="12">
    <pi-col [span]="6" [offset]="6">span: 6</pi-col>
    <pi-col [span]="6" [offset]="6">span: 6</pi-col>
</pi-row>

<!-- Responsive breakpoints -->
<pi-row [gutter]="[8, 8]">
    <pi-col [xs]="24" [sm]="12" [md]="8" [lg]="6" [xl]="4">Cell 1</pi-col>
    <pi-col [xs]="24" [sm]="12" [md]="8" [lg]="6" [xl]="4">Cell 2</pi-col>
    <pi-col [xs]="24" [sm]="12" [md]="8" [lg]="6" [xl]="4">Cell 3</pi-col>
    <pi-col [xs]="24" [sm]="12" [md]="8" [lg]="6" [xl]="4">Cell 4</pi-col>
    <pi-col [xs]="24" [sm]="12" [md]="8" [lg]="6" [xl]="4">Cell 5</pi-col>
    <pi-col [xs]="24" [sm]="12" [md]="8" [lg]="6" [xl]="4">Cell 6</pi-col>
</pi-row>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'gutter',
            kind: 'input',
            type: 'number | readonly [number, number]',
            defaultValue: '0',
            description: 'Horizontal & vertical 4px-scale gap.',
        },
        {
            name: 'align',
            kind: 'input',
            type: "'top' | 'middle' | 'bottom' | 'stretch'",
            defaultValue: "'top'",
            description: 'Vertical alignment of columns in row.',
        },
        {
            name: 'justify',
            kind: 'input',
            type: "'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'",
            defaultValue: "'start'",
            description: 'Horizontal justification of columns.',
        },
        {
            name: 'span',
            kind: 'input',
            type: '1..24',
            defaultValue: '24',
            description: 'Column width in 24-column grid tracks.',
        },
        {
            name: 'offset',
            kind: 'input',
            type: '0..23',
            defaultValue: '0',
            description: 'Leading empty tracks before column.',
        },
        {
            name: 'xs / sm / md / lg / xl',
            kind: 'input',
            type: 'number | IPiColBreakpoint',
            defaultValue: 'undefined',
            description: 'Responsive span/offset per viewport.',
        },
    ];
}
