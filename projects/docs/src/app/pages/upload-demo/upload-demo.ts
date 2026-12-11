import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiModal } from 'pi/modal';
import { IPiUploadFile, IPiUploadRequest, PiUpload } from 'pi/upload';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-upload-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiUpload, PiModal],
    templateUrl: './upload-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadDemoPageComponent {
    protected readonly files = signal<readonly IPiUploadFile[]>([
        { uid: '1', name: 'design-tokens.json', sizeLabel: '142 KB', status: 'uploading', percent: 68 },
        { uid: '2', name: 'brand-guidelines.pdf', sizeLabel: '2.4 MB', status: 'done', percent: 100 },
        { uid: '3', name: 'oversized-video.mp4', status: 'error', error: 'Exceeds 25 MB limit' },
    ]);

    protected readonly pictureFiles = signal<readonly IPiUploadFile[]>([
        {
            uid: 'p1',
            name: 'hero-banner.png',
            sizeLabel: '420 KB',
            status: 'done',
            percent: 100,
            thumbUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="120" height="120"%3E%3Crect width="120" height="120" fill="%236622cc"/%3E%3Ccircle cx="60" cy="60" r="28" fill="%23a475eb"/%3E%3C/svg%3E',
        },
    ]);

    protected readonly cardFiles = signal<readonly IPiUploadFile[]>([
        {
            uid: 'c1',
            name: 'avatar.png',
            sizeLabel: '96 KB',
            status: 'done',
            percent: 100,
            thumbUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="120" height="120"%3E%3Crect width="120" height="120" fill="%2310b981"/%3E%3Crect x="30" y="30" width="60" height="60" rx="12" fill="%23d1fae5"/%3E%3C/svg%3E',
        },
    ]);

    protected readonly simulatedFiles = signal<readonly IPiUploadFile[]>([]);
    protected readonly previewModalOpen = signal(false);
    protected readonly previewFile = signal<IPiUploadFile | null>(null);

    protected readonly simulatedRequest = (req: IPiUploadRequest): { unsubscribe: () => void } => {
        let progress = 0;
        const timer = setInterval(() => {
            progress += 25;
            if (progress < 100) {
                req.onProgress(progress);
            } else {
                clearInterval(timer);
                req.onSuccess({ ok: true });
            }
        }, 300);
        return {
            unsubscribe: () => clearInterval(timer),
        };
    };

    protected readonly code = `<upload mode="dropzone" multiple accept="image/*,.pdf" [maxSize]="5" [maxCount]="5" [(files)]="files" />`;

    protected readonly listTypesCode = `<upload listType="picture" accept="image/*" [(files)]="pictureFiles" />
<upload listType="picture-card" accept="image/*" [maxCount]="4" [(files)]="cardFiles" (preview)="onPreview($event)" />`;

    protected readonly lifecycleCode = `<upload
    mode="dropzone"
    multiple
    accept="image/*,.pdf"
    [maxSize]="2"
    [customRequest]="simulatedRequest"
    [(files)]="simulatedFiles"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'mode', kind: 'input', type: "'button' | 'dropzone'", defaultValue: "'button'", description: 'Upload trigger presentation.' },
        { name: 'files', kind: 'model', type: 'readonly IPiUploadFile[]', defaultValue: '[]', description: 'Managed file list (supports CVA).' },
        { name: 'multiple', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Allows selecting multiple files.' },
        { name: 'accept', kind: 'input', type: 'string', defaultValue: "''", description: 'Comma-separated MIME/wildcard/.ext filter validated in JS on select & drop.' },
        { name: 'maxSize', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Maximum file size per file in MB.' },
        { name: 'maxCount', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Maximum file count (1 replaces existing; > 1 caps slots).' },
        { name: 'directory', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Enables webkitdirectory folder selection and filters OS metadata files.' },
        { name: 'listType', kind: 'input', type: "'text' | 'picture' | 'picture-card'", defaultValue: "'text'", description: 'Presentation style for the uploaded file list.' },
        { name: 'showUploadList', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Whether to render the file list.' },
        { name: 'title / hint', kind: 'input', type: 'string', defaultValue: "''", description: 'Optional custom trigger title and dropzone hint text.' },
        { name: 'beforeUpload', kind: 'input', type: '((file: File, list: File[]) => boolean | Promise<boolean>) | null', defaultValue: 'null', description: 'Async/sync hook to allow or skip a valid file before upload.' },
        { name: 'customRequest', kind: 'input', type: '((req: IPiUploadRequest) => { unsubscribe?: () => void } | void) | null', defaultValue: 'null', description: 'Custom upload handler with progress/success/error callbacks and abort handle.' },
        { name: 'preview / remove', kind: 'output', type: 'IPiUploadFile', defaultValue: '—', description: 'Emitted when previewing or removing a file.' },
    ];

    protected onPreview(file: IPiUploadFile): void {
        this.previewFile.set(file);
        this.previewModalOpen.set(true);
    }
}
