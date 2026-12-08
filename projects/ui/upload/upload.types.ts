export type PI_UPLOAD_MODE = 'button' | 'dropzone';
export type PI_UPLOAD_STATUS = 'uploading' | 'done' | 'error';

export interface IPiUploadFile {
    readonly uid: string;
    readonly name: string;
    readonly sizeLabel?: string;
    readonly status: PI_UPLOAD_STATUS;
    readonly percent?: number;
    readonly errorMessage?: string;
}
