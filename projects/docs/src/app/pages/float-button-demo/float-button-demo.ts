import { isPlatformBrowser } from '@angular/common';
import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    inject,
    signal,
    viewChild,
} from '@angular/core';
import { FloatButtonComponent, FloatButtonGroupComponent } from 'pi/float-button';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-float-button-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        FloatButtonComponent,
        FloatButtonGroupComponent,
    ],
    templateUrl: './float-button-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloatButtonDemoPageComponent implements AfterViewInit {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _scrollContainer =
        viewChild<ElementRef<HTMLElement>>('scrollContainer');

    protected readonly speedDialOpen = signal(true);
    protected readonly badgeCount = signal(5);
    protected readonly scrollTopValue = signal(220);

    protected readonly mockParagraphs = [1, 2, 3, 4, 5, 6] as const;

    ngAfterViewInit(): void {
        if (!isPlatformBrowser(this._platformId)) return;
        const container = this._scrollContainer()?.nativeElement;
        if (container) {
            container.scrollTop = 220;
            this.scrollTopValue.set(Math.round(container.scrollTop));
        }
    }

    protected readonly basicHtml = `<pi-float-button icon="plus" type="primary" shape="circle" />
<pi-float-button icon="message-circle" type="default" shape="circle" />
<pi-float-button icon="sparkles" type="primary" shape="square" />
<pi-float-button icon="help-circle" type="default" shape="square" />
<pi-float-button icon="rocket" type="sweet" size="sm" />
<pi-float-button icon="bell" [badge]="5" tooltip="Notifications" />`;

    protected readonly groupBackTopHtml = `<pi-float-button-group [(open)]="speedDialOpen" icon="plus" closeIcon="x">
    <pi-float-button icon="file-text" size="sm" tooltip="Documentation" />
    <pi-float-button icon="share-2" size="sm" tooltip="Share Link" />
    <pi-float-button icon="message-square" type="sweet" size="sm" tooltip="Support Chat" />
</pi-float-button-group>

<pi-float-button
    type="primary"
    icon="arrow-up"
    tooltip="Back to top"
    [backTop]="120"
    [backTopTarget]="scrollContainer"
/>`;

    protected readonly groupBackTopTs = `protected readonly speedDialOpen = signal(true);`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'icon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: "'sparkles'",
            description: 'Icon name rendered via <pi-svg-loader> (defaults to arrow-up in backTop mode).',
        },
        {
            name: 'type',
            kind: 'input',
            type: "'default' | 'primary' | 'sweet'",
            defaultValue: "'default'",
            description: 'Raised surface, primary brand fill, or subtle sweet accent.',
        },
        {
            name: 'shape',
            kind: 'input',
            type: "'circle' | 'square'",
            defaultValue: "'circle'",
            description: 'Circular pill or 10px rounded square.',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'md' | 'sm'",
            defaultValue: "'md'",
            description: 'Strict 4px scale: md 40px, sm 36px.',
        },
        {
            name: 'tooltip',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Accessible floating hint label on hover or focus.',
        },
        {
            name: 'badge',
            kind: 'input',
            type: 'number | boolean | undefined',
            defaultValue: 'undefined',
            description: 'Count badge (99+ cap) or red status dot indicator.',
        },
        {
            name: 'backTop',
            kind: 'input',
            type: 'boolean | number',
            defaultValue: 'false',
            description: 'Scroll-to-top mode & visibility threshold in pixels.',
        },
    ];

    protected onIncrementBadge(): void {
        this.badgeCount.update((c) => c + 1);
    }

    protected onContainerScroll(event: Event): void {
        const target = event.target as HTMLElement;
        this.scrollTopValue.set(Math.round(target.scrollTop));
    }
}
