import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from '@pi/base/icon';
import {
    IPiUploadFile,
    IPiUploadRequest,
    PI_UPLOAD_LIST_TYPE,
    PI_UPLOAD_MODE,
} from './upload.types';

const OS_JUNK_FILES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
}

function isImageFile(file: File): boolean {
    return (
        file.type.startsWith('image/') ||
        /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(file.name)
    );
}

function matchesAccept(file: File, acceptStr: string): boolean {
    const tokens = acceptStr
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
    if (tokens.length === 0) return true;

    const fileName = file.name.toLowerCase();
    const mime = file.type.toLowerCase();

    return tokens.some((token) => {
        if (token.startsWith('.')) {
            return fileName.endsWith(token);
        }
        if (token.endsWith('/*')) {
            const prefix = token.slice(0, -1);
            return mime.startsWith(prefix);
        }
        return mime === token;
    });
}

@Component({
    selector: 'upload, pi-upload',
    imports: [IconComponent],
    templateUrl: './upload.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiUpload),
            multi: true,
        },
    ],
    host: {
        class: 'pi-upload-host',
    },
})
export class PiUpload implements ControlValueAccessor {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    readonly files = model<readonly IPiUploadFile[]>([]);
    readonly mode = input<PI_UPLOAD_MODE>('button');
    readonly accept = input<string>('');
    readonly multiple = input(false, { transform: booleanAttribute });
    readonly maxSize = input<number | null>(null);
    readonly maxCount = input<number | null>(null);
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly directory = input(false, { transform: booleanAttribute });
    readonly listType = input<PI_UPLOAD_LIST_TYPE>('text');
    readonly showUploadList = input(true, { transform: booleanAttribute });
    readonly buttonText = input<string>('Upload File');
    readonly title = input<string>('');
    readonly hint = input<string>('');
    readonly dropTitle = input<string>('Click or drag files to upload');
    readonly dropHint = input<string>('Supports PNG, JPG, SVG, or PDF');
    readonly pictureCardText = input<string>('Upload');
    readonly previewAriaLabel = input<string>('Preview file');
    readonly removeAriaLabel = input<string>('Remove file');
    readonly unsupportedFileTypeText = input<string>('Unsupported file type');
    readonly uploadFailedText = input<string>('Upload failed');

    readonly beforeUpload = input<
        ((file: File, fileList: File[]) => boolean | Promise<boolean>) | null
    >(null);
    readonly customRequest = input<
        ((req: IPiUploadRequest) => { unsubscribe?: () => void } | void) | null
    >(null);

    readonly preview = output<IPiUploadFile>();
    readonly remove = output<IPiUploadFile>();
    readonly fileRemove = output<IPiUploadFile>();

    protected readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInputRef');
    protected readonly dragging = signal(false);
    private readonly _cvaDisabled = signal(false);

    private readonly _objectUrls = new Map<string, string>();
    private readonly _activeRequests = new Map<string, () => void>();
    private _uidSeq = 0;

    private _onChange: (files: readonly IPiUploadFile[]) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        this._destroyRef.onDestroy(() => {
            for (const cancel of this._activeRequests.values()) {
                cancel();
            }
            this._activeRequests.clear();

            if (this._isBrowser) {
                for (const url of this._objectUrls.values()) {
                    URL.revokeObjectURL(url);
                }
            }
            this._objectUrls.clear();
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isDropzone = computed(() => this.mode() === 'dropzone');
    protected readonly isPictureCard = computed(() => this.listType() === 'picture-card');
    protected readonly isPictureList = computed(() => this.listType() === 'picture');

    protected readonly isAtMaxCount = computed(() => {
        const cap = this.maxCount();
        return cap !== null && cap > 1 && this.files().length >= cap;
    });

    protected readonly isTriggerDisabled = computed(
        () => this.isDisabled() || this.isAtMaxCount()
    );

    protected readonly resolvedButtonText = computed(
        () => this.title() || this.buttonText()
    );
    protected readonly resolvedDropTitle = computed(
        () => this.title() || this.dropTitle()
    );
    protected readonly resolvedDropHint = computed(
        () => this.hint() || this.dropHint()
    );

    protected readonly dropzoneClasses = computed(() => {
        const classes = ['pi-upload-dropzone'];
        if (this.isTriggerDisabled()) {
            classes.push('pi-upload-dropzone--disabled');
        } else if (this.dragging()) {
            classes.push('pi-upload-dropzone--dragging');
        }
        return classes.join(' ');
    });

    protected readonly renderedFiles = computed(() =>
        this.files().map((f) => {
            const isError = f.status === 'error';
            const isDone = f.status === 'done';
            const errText = f.error ?? f.errorMessage ?? '';
            const previewSrc = f.thumbUrl || f.url || '';
            return {
                ...f,
                resolvedSizeLabel:
                    f.sizeLabel ?? (f.size !== undefined ? formatFileSize(f.size) : ''),
                resolvedError: errText,
                previewSrc,
                canPreview: Boolean(previewSrc),
                rowClasses: isError ? 'pi-upload-row pi-upload-row--error' : 'pi-upload-row',
                pictureCardClasses: isError
                    ? 'pi-upload-card pi-upload-card--error'
                    : 'pi-upload-card',
                iconName: isError ? 'circle-x' : isDone ? 'circle-check' : 'file-text',
                iconClass: isError
                    ? 'pi-upload-status-icon pi-upload-status-icon--error'
                    : isDone
                      ? 'pi-upload-status-icon pi-upload-status-icon--done'
                      : 'pi-upload-status-icon',
                textClass: isError
                    ? 'pi-upload-filename pi-upload-filename--error'
                    : 'pi-upload-filename',
                percentWidth: `${Math.min(100, Math.max(0, f.percent ?? 0))}%`,
            };
        })
    );

    protected openFilePicker(): void {
        if (this.isTriggerDisabled()) return;
        this.fileInputRef()?.nativeElement.click();
    }

    protected onFilesSelected(event: Event): void {
        const inputEl = event.target as HTMLInputElement;
        if (inputEl.files?.length) {
            void this._processIncomingFiles(Array.from(inputEl.files));
            inputEl.value = '';
        }
    }

    protected onDragOver(event: DragEvent): void {
        event.preventDefault();
        if (!this.isTriggerDisabled()) this.dragging.set(true);
    }

    protected onDragLeave(): void {
        this.dragging.set(false);
    }

    protected onDrop(event: DragEvent): void {
        event.preventDefault();
        this.dragging.set(false);
        if (this.isTriggerDisabled() || !event.dataTransfer?.files.length) return;
        void this._processIncomingFiles(Array.from(event.dataTransfer.files));
    }

    protected onPreview(file: IPiUploadFile): void {
        this.preview.emit(file);
    }

    protected removeFile(file: IPiUploadFile): void {
        if (this.isDisabled()) return;
        this._cleanupFileResources(file.uid);

        const next = this.files().filter((f) => f.uid !== file.uid);
        this.files.set(next);
        this._onChange(next);
        this._onTouched();
        this.remove.emit(file);
        this.fileRemove.emit(file);
    }

    private async _processIncomingFiles(rawFiles: File[]): Promise<void> {
        if (this.isDisabled()) return;

        // Step 2: Directory & multiple normalization
        let incoming = this.directory()
            ? rawFiles.filter((f) => !OS_JUNK_FILES.has(f.name) && !f.name.startsWith('._'))
            : this.multiple()
              ? rawFiles
              : rawFiles.slice(0, 1);

        if (incoming.length === 0) return;

        // Step 3: maxCount enforcement
        const cap = this.maxCount();
        const replaceExisting = cap === 1;
        if (replaceExisting) {
            incoming = incoming.slice(0, 1);
        } else if (cap !== null && cap > 1) {
            const remaining = Math.max(0, cap - this.files().length);
            if (remaining === 0) return;
            incoming = incoming.slice(0, remaining);
        }

        const acceptStr = this.accept();
        const maxSizeMb = this.maxSize();
        const beforeHook = this.beforeUpload();
        const requestHook = this.customRequest();

        const prepared: Array<{ readonly item: IPiUploadFile; readonly file: File; readonly valid: boolean }> = [];

        for (const file of incoming) {
            // Step 4: JS-level accept validation
            let validationError = '';
            if (acceptStr && !matchesAccept(file, acceptStr)) {
                validationError = this.unsupportedFileTypeText();
            }

            // Step 5: maxSize validation (MB)
            if (!validationError && maxSizeMb !== null && file.size > maxSizeMb * 1024 * 1024) {
                validationError = `Exceeds ${maxSizeMb} MB limit`;
            }

            // Step 6: beforeUpload hook (only for valid files)
            if (!validationError && beforeHook) {
                const allowed = await beforeHook(file, incoming);
                if (!allowed) continue;
            }

            const uid = `${Date.now()}-${++this._uidSeq}-${file.name}`;
            let thumbUrl: string | undefined;

            // Step 7: Thumbnail generation & memory tracking
            if (this._isBrowser && isImageFile(file)) {
                thumbUrl = URL.createObjectURL(file);
                this._objectUrls.set(uid, thumbUrl);
            }

            const valid = validationError === '';
            const item: IPiUploadFile = {
                uid,
                name: file.name,
                size: file.size,
                type: file.type,
                sizeLabel: formatFileSize(file.size),
                status: valid ? (requestHook ? 'uploading' : 'done') : 'error',
                percent: valid ? (requestHook ? 0 : 100) : undefined,
                error: validationError || undefined,
                errorMessage: validationError || undefined,
                thumbUrl,
                rawFile: file,
            };

            prepared.push({ item, file, valid });
        }

        if (prepared.length === 0) return;

        if (replaceExisting) {
            for (const oldFile of this.files()) {
                this._cleanupFileResources(oldFile.uid);
            }
        }

        const addedItems = prepared.map((p) => p.item);
        const nextFiles = replaceExisting ? addedItems : [...this.files(), ...addedItems];
        this.files.set(nextFiles);
        this._onChange(nextFiles);
        this._onTouched();

        // Step 8: customRequest execution for valid files
        if (requestHook) {
            for (const entry of prepared) {
                if (!entry.valid) continue;
                const uid = entry.item.uid;
                const handle = requestHook({
                    file: entry.file,
                    item: entry.item,
                    onProgress: (percent: number) => {
                        const clamped = Math.min(100, Math.max(0, Math.round(percent)));
                        this._patchFile(uid, { percent: clamped, status: 'uploading' });
                    },
                    onSuccess: (_response?: unknown, url?: string) => {
                        this._activeRequests.delete(uid);
                        this._patchFile(uid, {
                            status: 'done',
                            percent: 100,
                            url: url ?? entry.item.url,
                        });
                    },
                    onError: (err: string | Error) => {
                        this._activeRequests.delete(uid);
                        const msg = typeof err === 'string' ? err : err.message || this.uploadFailedText();
                        this._patchFile(uid, {
                            status: 'error',
                            error: msg,
                            errorMessage: msg,
                        });
                    },
                });
                if (handle?.unsubscribe) {
                    this._activeRequests.set(uid, handle.unsubscribe);
                }
            }
        }
    }

    private _patchFile(uid: string, patch: Partial<IPiUploadFile>): void {
        let changed = false;
        const next = this.files().map((item) => {
            if (item.uid !== uid) return item;
            changed = true;
            return { ...item, ...patch };
        });
        if (!changed) return;
        this.files.set(next);
        this._onChange(next);
    }

    private _cleanupFileResources(uid: string): void {
        const cancel = this._activeRequests.get(uid);
        if (cancel) {
            cancel();
            this._activeRequests.delete(uid);
        }
        const blobUrl = this._objectUrls.get(uid);
        if (blobUrl && this._isBrowser) {
            URL.revokeObjectURL(blobUrl);
        }
        this._objectUrls.delete(uid);
    }

    writeValue(value: readonly IPiUploadFile[] | null): void {
        this.files.set(value ?? []);
    }

    registerOnChange(fn: (files: readonly IPiUploadFile[]) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }
}
