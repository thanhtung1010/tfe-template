import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import {
    FlexComponent,
    PI_FLEX_ALIGN,
    PI_FLEX_GAP_PRESET,
    PI_FLEX_JUSTIFY,
} from 'pi/flex';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IJustifySample {
    readonly label: string;
    readonly justify: PI_FLEX_JUSTIFY;
}

interface IAlignSample {
    readonly label: string;
    readonly align: PI_FLEX_ALIGN;
}

interface IGapPresetSample {
    readonly gap: PI_FLEX_GAP_PRESET;
    readonly badge: string;
}

@Component({
    selector: 'docs-flex-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, FlexComponent, ButtonComponent],
    templateUrl: './flex-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class FlexDemoPageComponent {
    protected readonly justifySamples: readonly IJustifySample[] = [
        { label: 'justify="start"', justify: 'start' },
        { label: 'justify="center"', justify: 'center' },
        { label: 'justify="end"', justify: 'end' },
        { label: 'justify="space-between"', justify: 'space-between' },
    ];

    protected readonly alignSamples: readonly IAlignSample[] = [
        { label: 'align="start"', align: 'start' },
        { label: 'align="center"', align: 'center' },
        { label: 'align="end"', align: 'end' },
    ];

    protected readonly gapPresets: readonly IGapPresetSample[] = [
        { gap: 'sm', badge: 'gap="sm" (8px)' },
        { gap: 'md', badge: 'gap="md" (16px)' },
        { gap: 'lg', badge: 'gap="lg" (24px)' },
    ];

    protected readonly wrapActions: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

    protected readonly directionHtml = `<pi-flex gap="sm">
    <div class="box">1</div>
    <div class="box">2</div>
    <div class="box">3</div>
    <div class="box">4</div>
</pi-flex>
<pi-flex reverse gap="sm">...</pi-flex>
<pi-flex vertical gap="sm">...</pi-flex>`;

    protected readonly justifyAlignHtml = `<pi-flex justify="start" align="center" gap="sm">...</pi-flex>
<pi-flex justify="center" align="center" gap="sm">...</pi-flex>
<pi-flex justify="end" align="center" gap="sm">...</pi-flex>
<pi-flex justify="space-between" align="center" gap="sm">...</pi-flex>

<pi-flex align="start" justify="center" gap="sm">...</pi-flex>
<pi-flex align="center" justify="center" gap="sm">...</pi-flex>
<pi-flex align="end" justify="center" gap="sm">...</pi-flex>`;

    protected readonly gapWrapHtml = `<pi-flex gap="sm">
    <button pi-button size="lg" variant="primary" type="button">Primary</button>
    <button pi-button size="lg" type="button">Default</button>
    <button pi-button size="lg" type="button">Default</button>
</pi-flex>
<pi-flex gap="md">...</pi-flex>
<pi-flex gap="lg">...</pi-flex>

<pi-flex wrap="wrap" gap="sm">
    @for (n of wrapActions; track n) {
        <button pi-button size="sm" type="button">Action {{ n }}</button>
    }
</pi-flex>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'vertical',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Switches flex direction to column.',
        },
        {
            name: 'reverse',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Reverses item order along main axis.',
        },
        {
            name: 'justify',
            kind: 'input',
            type: "'start' | 'center' | 'end' | 'between' | 'around' | 'evenly' | 'space-between'",
            defaultValue: "'start'",
            description: 'Main-axis content justification.',
        },
        {
            name: 'align',
            kind: 'input',
            type: "'start' | 'center' | 'end' | 'stretch' | 'baseline'",
            defaultValue: "'stretch'",
            description: 'Cross-axis item alignment.',
        },
        {
            name: 'gap',
            kind: 'input',
            type: "'sm' | 'md' | 'lg' | number",
            defaultValue: "'md'",
            description: '4px scale: sm 8px, md 16px, lg 24px, or custom px number.',
        },
        {
            name: 'wrap',
            kind: 'input',
            type: "boolean | 'nowrap' | 'wrap' | 'wrap-reverse'",
            defaultValue: 'false',
            description: 'Enables multi-line flex wrapping.',
        },
    ];
}
