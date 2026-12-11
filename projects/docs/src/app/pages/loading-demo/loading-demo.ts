import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from 'pi/button';
import { IconComponent } from 'pi/icon';
import {
    PiLoadingBarComponent,
    PiSkeletonAvatar,
    PiSkeletonButton,
    PiSkeletonComponent,
    PiSkeletonInput,
    PiSpinComponent,
} from 'pi/loading';
import { PiSwitch } from 'pi/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-loading-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        PiSpinComponent,
        PiSkeletonComponent,
        PiLoadingBarComponent,
        PiSkeletonAvatar,
        PiSkeletonButton,
        PiSkeletonInput,
        ButtonComponent,
        IconComponent,
        PiSwitch,
    ],
    templateUrl: './loading-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoadingDemoPageComponent {
    protected readonly overlaySpinning = signal(true);
    protected readonly skeletonLoading = signal(true);
    protected readonly skeletonActive = signal(true);
    protected readonly barLoading = signal(true);

    protected readonly spinCode = `<pi-spin size="sm" />
<pi-spin size="md" />
<pi-spin size="lg" icon="refresh-cw" />
<pi-spin [iconTemplate]="sparkleLoaderTpl" />

<pi-spin overlay [loading]="overlaySpinning()" tip="Syncing workspace...">
    <div class="min-h-[140px] p-6">Wrapped content</div>
</pi-spin>`;

    protected readonly skeletonCode = `<pi-skeleton [loading]="skeletonLoading()" [active]="skeletonActive()" avatar [rows]="3">
    <div>Loaded profile content!</div>
</pi-skeleton>
<pi-skeleton-avatar size="md" [active]="skeletonActive()" />
<pi-skeleton-button size="md" [active]="skeletonActive()" />
<pi-skeleton-input size="lg" [active]="skeletonActive()" />`;

    protected readonly barCode = `<pi-loading-bar [loading]="barLoading()" tip="Connecting to edge cluster..." />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'pi-spin: loading / overlay', kind: 'input', type: 'boolean / boolean', defaultValue: 'true / false', description: 'Controls spinner visibility and centered overlay wrapping.' },
        { name: 'pi-spin: size / tip', kind: 'input', type: "'sm' | 'md' | 'lg' / string", defaultValue: "'md' / ''", description: 'Spinner size (16 / 24 / 36px) and optional status label.' },
        { name: 'pi-spin: icon / iconTemplate', kind: 'input', type: 'string | null / TemplateRef | null', defaultValue: 'null', description: 'Custom spinning <pi-icon> name or custom TemplateRef.' },
        { name: 'pi-skeleton: loading / active', kind: 'input', type: 'boolean / boolean', defaultValue: 'true / false', description: 'Toggles placeholder vs projected content and shimmer animation.' },
        { name: 'pi-skeleton: rows / avatar / title', kind: 'input', type: 'number / boolean / boolean', defaultValue: '3 / false / true', description: 'Configures placeholder rows, avatar circle, and title bar.' },
        { name: 'pi-loading-bar: loading / size / tip', kind: 'input', type: "boolean / 'sm' | 'md' | 'lg' / string", defaultValue: "true / 'md' / ''", description: 'Indeterminate sliding loading bar visibility, track height, and helper text.' },
    ];
}
