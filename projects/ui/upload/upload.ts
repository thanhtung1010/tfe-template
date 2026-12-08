import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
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
import {
    PI_ICON_CHECK_CIRCLE,
    PI_ICON_CLOSE,
    PI_ICON_ERROR_CIRCLE,
    PI_ICON_FILE_TEXT,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { IPiUploadFile, PI_UPLOAD_MODE } from './upload.types';

const UPLOAD_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>';

@Component({
    selector: 'pi-upload',
    imports: [SvgLoaderComponent],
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
        class: 'block w-full',
    },
})
export class PiUpload implements ControlValueAccessor {
    private readonly _svgService = inject(SvgLoaderService);

    readonly files = model<readonly IPiUploadFile[]>([]);
    readonly mode = input<PI_UPLOAD_MODE>('button');
    readonly accept = input<string>('');
    readonly multiple = input(false, { transform: booleanAttribute });
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly buttonText = input<string>('Upload File');

    readonly fileRemove = output<IPiUploadFile>();

    protected readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInputRef');
    protected readonly dragging = signal(false);
    private readonly _cvaDisabled = signal(false);

    private _onChange: (files: readonly IPiUploadFile[]) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    constructor() {
        this._svgService.registerIcons({
            'pi-upload': UPLOAD_SVG,
            'pi-file-text': PI_ICON_FILE_TEXT,
            'pi-check-circle': PI_ICON_CHECK_CIRCLE,
            'pi-error-circle': PI_ICON_ERROR_CIRCLE,
            'pi-close': PI_ICON_CLOSE,
        });
    }

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isDropzone = computed(() => this.mode() === 'dropzone');

    protected readonly dropzoneClasses = computed(() => {
        const base =
            'flex w-full flex-col items-center justify-center gap-2 rounded-pi-xl border border-dashed p-7 text-center transition-colors duration-150';
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        return this.dragging()
            ? `${base} cursor-pointer border-pi-primary bg-pi-sweet/60`
            : `${base} cursor-pointer border-pi-border-strong bg-pi-bg-subtle hover:border-pi-border-hover`;
    });

    protected readonly renderedFiles = computed(() =>
        this.files().map((f) => {
            const isError = f.status === 'error';
            const isDone = f.status === 'done';
            return {
                ...f,
                rowClasses: isError
                    ? 'flex flex-col gap-1.5 rounded-pi-md border border-pi-error-border bg-pi-error-bg px-3 py-2.5'
                    : 'flex flex-col gap-1.5 rounded-pi-md border border-pi-border bg-pi-bg-subtle px-3 py-2.5',
                iconName: isError ? 'pi-error-circle' : isDone ? 'pi-check-circle' : 'pi-file-text',
                iconClass: isError
                    ? 'shrink-0 text-pi-error'
                    : isDone
                    ? 'shrink-0 text-pi-success'
                    : 'shrink-0 text-pi-primary',
                textClass: isError
                    ? 'truncate text-[13px] font-medium text-pi-error-text'
                    : 'truncate text-[13px] font-medium text-pi-text',
                percentWidth: `${Math.min(100, Math.max(0, f.percent ?? 0))}%`,
            };
        })
    );

    protected openFilePicker(): void {
        if (this.isDisabled()) return;
        this.fileInputRef()?.nativeElement.click();
    }

    protected onFilesSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files?.length) {
            this._addNativeFiles(Array.from(input.files));
            input.value = '';
        }
    }

    protected onDragOver(event: DragEvent): void {
        event.preventDefault();
        if (!this.isDisabled()) this.dragging.set(true);
    }

    protected onDragLeave(): void {
        this.dragging.set(false);
    }

    protected onDrop(event: DragEvent): void {
        event.preventDefault();
        this.dragging.set(false);
        if (this.isDisabled() || !event.dataTransfer?.files.length) return;
        this._addNativeFiles(Array.from(event.dataTransfer.files));
    }

    protected removeFile(file: IPiUploadFile): void {
        if (this.isDisabled()) return;
        const next = this.files().filter((f) => f.uid !== file.uid);
        this.files.set(next);
        this._onChange(next);
        this._onTouched();
        this.fileRemove.emit(file);
    }

    private _addNativeFiles(list: File[]): void {
        const added: IPiUploadFile[] = list.map((file, idx) => ({
            uid: `${Date.now()}-${idx}-${file.name}`,
            name: file.name,
            sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
            status: 'done',
            percent: 100,
        }));
        const next = this.multiple() ? [...this.files(), ...added] : added.slice(0, 1);
        this.files.set(next);
        this._onChange(next);
        this._onTouched();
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
