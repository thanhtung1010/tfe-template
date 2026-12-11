export type PI_EDITOR_STATUS = 'default' | 'error';

export type PI_EDITOR_TEXT_SIZE_KEY = 'sm' | 'base' | 'lg' | 'h1' | 'h2' | 'h3';

export interface IPiEditorTextSizeOption {
    readonly key: PI_EDITOR_TEXT_SIZE_KEY;
    readonly label: string;
}
