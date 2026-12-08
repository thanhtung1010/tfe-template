import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiUploadFile, PiUpload } from 'pi/upload';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-upload-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiUpload],
    templateUrl: './upload-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadDemoPageComponent {
    protected readonly files = signal<readonly IPiUploadFile[]>([
        { uid: '1', name: 'design-tokens.json', sizeLabel: '142 KB · 68%', status: 'uploading', percent: 68 },
        { uid: '2', name: 'brand-guidelines.pdf', sizeLabel: '2.4 MB', status: 'done', percent: 100 },
        { uid: '3', name: 'oversized-video.mp4', status: 'error', errorMessage: 'Exceeds 25 MB limit' },
    ]);

    protected readonly code = `<pi-upload mode="dropzone" multiple [(files)]="files" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'mode', kind: 'input', type: "'button' | 'dropzone'", defaultValue: "'button'", description: 'Upload trigger presentation.' },
        { name: 'files', kind: 'model', type: 'readonly IPiUploadFile[]', defaultValue: '[]', description: 'Managed file list (also supports ControlValueAccessor).' },
        { name: 'multiple', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Allows selecting multiple files.' },
    ];
}
