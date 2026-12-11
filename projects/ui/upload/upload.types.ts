export type PI_UPLOAD_MODE = 'button' | 'dropzone';
export type PI_UPLOAD_LIST_TYPE = 'text' | 'picture' | 'picture-card';
export type PI_UPLOAD_STATUS = 'uploading' | 'done' | 'error';

export interface IPiUploadFile {
    readonly uid: string;
    readonly name: string;
    readonly size?: number;
    readonly type?: string;
    readonly sizeLabel?: string;
    readonly status: PI_UPLOAD_STATUS;
    readonly percent?: number;
    readonly error?: string;
    readonly errorMessage?: string;
    readonly url?: string;
    readonly thumbUrl?: string;
    readonly rawFile?: File;
}

export interface IPiUploadRequest {
    readonly file: File;
    readonly item: IPiUploadFile;
    readonly onProgress: (percent: number) => void;
    readonly onSuccess: (response?: unknown, url?: string) => void;
    readonly onError: (error: string | Error) => void;
}
