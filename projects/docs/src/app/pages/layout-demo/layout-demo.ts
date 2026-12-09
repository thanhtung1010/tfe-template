import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import {
    ContentComponent,
    FooterComponent,
    HeaderComponent,
    LayoutComponent,
    SiderComponent,
} from 'pi/layout';
import { IconComponent } from 'pi/icon';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-layout-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        LayoutComponent,
        HeaderComponent,
        SiderComponent,
        ContentComponent,
        FooterComponent,
        ButtonComponent,
        IconComponent,
    ],
    templateUrl: './layout-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class LayoutDemoPageComponent {
    protected readonly siderCollapsed = signal(false);

    protected readonly siderStatusLabel = computed(() =>
        this.siderCollapsed() ? '[collapsed]="true" · 64px' : '[collapsed]="false" · 200px'
    );

    protected readonly toggleButtonLabel = computed(() =>
        this.siderCollapsed() ? 'Expand Sider' : 'Collapse Sider'
    );

    protected readonly siderLabelClasses = computed(() =>
        this.siderCollapsed()
            ? 'whitespace-nowrap pr-2.5 transition-opacity duration-100 ease-in opacity-0 pointer-events-none'
            : 'whitespace-nowrap pr-2.5 transition-opacity duration-200 delay-75 ease-out opacity-100'
    );

    protected readonly classicHtml = `<pi-layout>
    <pi-header>Header</pi-header>
    <pi-layout>
        <pi-sider [width]="240">Sider</pi-sider>
        <pi-content>Content</pi-content>
    </pi-layout>
    <pi-footer>Footer</pi-footer>
</pi-layout>`;

    protected readonly collapsibleHtml = `<pi-layout>
    <pi-sider collapsible [(collapsed)]="siderCollapsed" [width]="200" [collapsedWidth]="64">
        Navigation Items
    </pi-sider>
    <pi-layout>
        <pi-header>App Header</pi-header>
        <pi-content>Main Workspace</pi-content>
        <pi-footer>Footer</pi-footer>
    </pi-layout>
</pi-layout>`;

    protected readonly nestedHtml = `<pi-layout>
    <pi-header>Outer Header</pi-header>
    <pi-layout>
        <pi-sider [width]="160">Left Sider</pi-sider>
        <pi-layout>
            <pi-layout>
                <pi-content>Nested pi-content</pi-content>
                <pi-sider [width]="160">Right Sider</pi-sider>
            </pi-layout>
            <pi-footer>Nested pi-footer</pi-footer>
        </pi-layout>
    </pi-layout>
</pi-layout>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'pi-layout',
            kind: 'slot',
            type: 'hasSider?: boolean',
            defaultValue: 'auto',
            description: 'Root flex shell (auto-detects child pi-sider for row vs column).',
        },
        {
            name: 'pi-header',
            kind: 'slot',
            type: 'height?: number | string',
            defaultValue: '56',
            description: 'Top navigation header bar container.',
        },
        {
            name: 'pi-sider',
            kind: 'slot',
            type: 'width / collapsedWidth',
            defaultValue: '240 / 64',
            description: 'Fixed or collapsible sidebar container.',
        },
        {
            name: 'collapsed',
            kind: 'model',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Two-way collapsed state signal on pi-sider.',
        },
        {
            name: 'collapsible',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'Renders built-in 40px bottom collapse toggle bar.',
        },
        {
            name: 'breakpoint',
            kind: 'input',
            type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
            defaultValue: 'undefined',
            description: 'SSR-safe responsive viewport auto-collapse threshold.',
        },
        {
            name: 'pi-content / footer',
            kind: 'slot',
            type: 'semantic containers',
            defaultValue: '—',
            description: 'Flexible main workspace body and bottom footer bar.',
        },
    ];

    protected onToggleSider(): void {
        this.siderCollapsed.update((val) => !val);
    }
}
