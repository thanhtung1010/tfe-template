import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    PI_TYPOGRAPHY_COLOR,
    TypographyComponent,
} from 'pi/typography';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IColorRoleSample {
    readonly label: string;
    readonly color: PI_TYPOGRAPHY_COLOR;
    readonly token: string;
}

@Component({
    selector: 'docs-typography-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, TypographyComponent],
    templateUrl: './typography-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypographyDemoPageComponent {
    protected readonly colorSamples: readonly IColorRoleSample[] = [
        { label: 'Primary Text', color: 'primary', token: 'color="primary"' },
        { label: 'Secondary Text', color: 'secondary', token: 'color="secondary"' },
        { label: 'Tertiary Text', color: 'tertiary', token: 'color="tertiary"' },
        { label: 'Disabled Text', color: 'disabled', token: 'color="disabled"' },
        { label: 'Highlight', color: 'highlight', token: 'color="highlight"' },
        { label: 'Success', color: 'success', token: 'color="success"' },
        { label: 'Warning', color: 'warning', token: 'color="warning"' },
        { label: 'Danger', color: 'danger', token: 'color="danger"' },
    ];

    protected readonly scaleHtml = `<h1 pi-typography variant="h1">Heading 1</h1>
<h2 pi-typography variant="h2">Heading 2 — Display</h2>
<h3 pi-typography variant="h3">Heading 3 — Section Title</h3>
<h4 pi-typography variant="h4">Heading 4 — Feature Group</h4>
<h5 pi-typography variant="h5">Heading 5 — Card Heading</h5>
<p pi-text variant="subtitle1">Subtitle 1 — Lead summary introducing a module or workflow.</p>
<p pi-text variant="body2" color="secondary">Body 2 — Default reading copy styled with secondary ink.</p>
<span pi-text variant="caption1" color="tertiary">Caption 1 — Helper metadata and timestamps.</span>`;

    protected readonly formattingHtml = `<span pi-text color="highlight" weight="semibold">Highlight</span>
<span pi-text weight="bold">Strong (Bold)</span>
<span pi-text color="highlight" underline>Underlined Link</span>
<span pi-text color="tertiary" delete>Strikethrough</span>
<span pi-text code>npm install pi -E</span>
<span pi-text copyable="pnpm add pi">pnpm add pi</span>
<p pi-text [ellipsis]="true">Single-line ellipsis truncation keeps full accessible text in the DOM...</p>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'variant',
            kind: 'input',
            type: "'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'subtitle1' | 'body1' | 'body2' | 'caption1'...",
            defaultValue: "'body2'",
            description: 'Typography scale preset mapped from Inter design tokens.',
        },
        {
            name: 'color',
            kind: 'input',
            type: "'primary' | 'secondary' | 'tertiary' | 'disabled' | 'highlight' | 'success' | 'warning' | 'danger'",
            defaultValue: "'primary'",
            description: 'Semantic text color token role for Light & Dark modes.',
        },
        {
            name: 'weight',
            kind: 'input',
            type: "'normal' | 'medium' | 'semibold' | 'bold' | undefined",
            defaultValue: 'undefined',
            description: 'Font weight override (400–700).',
        },
        {
            name: 'underline / delete',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Renders underline or strikethrough text decoration.',
        },
        {
            name: 'code',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Formats content as a monospace inline code pill.',
        },
        {
            name: 'ellipsis',
            kind: 'input',
            type: 'boolean | number',
            defaultValue: 'false',
            description: 'Single-line (true) or multi-line (line count >= 2) truncation.',
        },
        {
            name: 'copyable',
            kind: 'input',
            type: 'boolean | string',
            defaultValue: 'false',
            description: 'Appends accessible click-to-copy icon button.',
        },
    ];
}
