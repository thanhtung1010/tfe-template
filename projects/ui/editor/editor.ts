import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconComponent } from 'pi/icon';
import { PiOverlayService } from 'pi/internal/overlay';
import {
    IPiEditorTextSizeOption,
    PI_EDITOR_STATUS,
    PI_EDITOR_TEXT_SIZE_KEY,
} from './editor.types';
import { createSafeTextFragment, sanitizeEditorHtml } from './sanitize-html';

const TEXT_SIZE_OPTIONS: readonly IPiEditorTextSizeOption[] = [
    { key: 'sm', label: 'Small' },
    { key: 'base', label: 'Normal' },
    { key: 'lg', label: 'Large' },
    { key: 'h1', label: 'Heading 1' },
    { key: 'h2', label: 'Heading 2' },
    { key: 'h3', label: 'Heading 3' },
];

interface IToolbarState {
    readonly bold: boolean;
    readonly italic: boolean;
    readonly underline: boolean;
    readonly strike: boolean;
    readonly ul: boolean;
    readonly ol: boolean;
    readonly blockquote: boolean;
    readonly sizeKey: PI_EDITOR_TEXT_SIZE_KEY;
}

const DEFAULT_TOOLBAR_STATE: IToolbarState = {
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    ul: false,
    ol: false,
    blockquote: false,
    sizeKey: 'base',
};

@Component({
    selector: 'pi-editor',
    imports: [IconComponent],
    templateUrl: './editor.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiEditorComponent),
            multi: true,
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class PiEditorComponent implements ControlValueAccessor {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _overlay = inject(PiOverlayService);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    private readonly _editorRef = viewChild<ElementRef<HTMLElement>>('editorRef');
    private readonly _sizeTriggerRef = viewChild<ElementRef<HTMLElement>>('sizeTriggerRef');
    private readonly _sizePanelRef = viewChild<ElementRef<HTMLElement>>('sizePanelRef');

    readonly value = model<string>('');
    readonly placeholder = input<string>('Write something...');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly minHeight = input<string>('160px');
    readonly maxHeight = input<string | null>(null);
    readonly status = input<PI_EDITOR_STATUS>('default');
    readonly ariaLabel = input<string>('Rich text editor');

    protected readonly sizeOptions = TEXT_SIZE_OPTIONS;
    protected readonly sizeDropdownOpen = signal(false);
    protected readonly sizeCoords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });

    private readonly _focused = signal(false);
    private readonly _cvaDisabled = signal(false);
    private readonly _toolbarState = signal<IToolbarState>(DEFAULT_TOOLBAR_STATE);

    private _onChange: (value: string) => void = () => undefined;
    private _onTouched: () => void = () => undefined;

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isEditable = computed(() => !this.isDisabled() && !this.readonly());

    protected readonly effectiveStatus = computed<PI_EDITOR_STATUS>(() => {
        if (this.status() === 'error' || this.invalid()) return 'error';
        return 'default';
    });

    protected readonly ariaInvalid = computed(() =>
        this.effectiveStatus() === 'error' ? 'true' : null
    );

    protected readonly currentSizeLabel = computed(() => {
        const key = this._toolbarState().sizeKey;
        return TEXT_SIZE_OPTIONS.find((opt) => opt.key === key)?.label ?? 'Normal';
    });

    protected readonly currentSizeKey = computed(() => this._toolbarState().sizeKey);

    protected readonly wrapperClasses = computed(() => {
        const base =
            'flex w-full flex-col overflow-hidden rounded-pi-md border transition-all duration-150';
        if (this.isDisabled()) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        if (this.effectiveStatus() === 'error') {
            return this._focused()
                ? `${base} border-pi-error bg-pi-surface ring-2 ring-pi-error/20`
                : `${base} border-pi-error bg-pi-surface hover:border-pi-error-hover`;
        }
        return this._focused()
            ? `${base} border-pi-primary bg-pi-surface ring-2 ring-pi-primary/20`
            : `${base} border-pi-border-strong bg-pi-surface hover:border-pi-border-hover`;
    });

    protected readonly boldBtnClasses = computed(() => this._toolBtnClasses(this._toolbarState().bold));
    protected readonly italicBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().italic)
    );
    protected readonly underlineBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().underline)
    );
    protected readonly strikeBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().strike)
    );
    protected readonly ulBtnClasses = computed(() => this._toolBtnClasses(this._toolbarState().ul));
    protected readonly olBtnClasses = computed(() => this._toolBtnClasses(this._toolbarState().ol));
    protected readonly quoteBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().blockquote)
    );
    protected readonly utilBtnClasses = computed(() => this._toolBtnClasses(false));

    protected readonly sizeTriggerClasses = computed(() => {
        const base =
            'inline-flex h-7 items-center justify-between gap-1.5 rounded-pi-sm border px-2 text-xs font-medium transition-colors';
        if (!this.isEditable()) {
            return `${base} cursor-not-allowed border-pi-border bg-pi-bg-disabled text-pi-text-disabled`;
        }
        return this.sizeDropdownOpen()
            ? `${base} cursor-pointer border-pi-primary bg-pi-sweet text-pi-on-sweet`
            : `${base} cursor-pointer border-pi-border bg-pi-surface text-pi-text hover:bg-pi-surface-hover`;
    });

    constructor() {
        afterNextRender(() => {
            const clean = sanitizeEditorHtml(this.value(), true);
            if (clean !== this.value()) {
                this.value.set(clean);
            }
            this._syncValueToDom(clean);
        });

        // Boundary 4 (external model/value updates): always sanitize before writing to DOM
        effect(() => {
            const val = this.value();
            if (!this._isBrowser) return;
            const clean = sanitizeEditorHtml(val, true);
            if (clean !== val) {
                this.value.set(clean);
            }
            this._syncValueToDom(clean);
        });

        effect((onCleanup) => {
            if (!this.sizeDropdownOpen()) return;
            const trigger = this._sizeTriggerRef()?.nativeElement;
            const panel = this._sizePanelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 4);
            this.sizeCoords.set({
                top: pos.top,
                left: pos.left,
                transformOrigin: pos.transformOrigin,
            });

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onDismiss: () => this.sizeDropdownOpen.set(false),
            });
            onCleanup(unbind);
        });

        effect((onCleanup) => {
            if (!this._isBrowser) return;
            const onSelectionChange = (): void => {
                if (this._focused()) {
                    this._refreshToolbarState();
                }
            };
            this._document.addEventListener('selectionchange', onSelectionChange);
            onCleanup(() =>
                this._document.removeEventListener('selectionchange', onSelectionChange)
            );
        });
    }

    private _toolBtnClasses(active: boolean): string {
        const base =
            'inline-flex h-7 w-7 items-center justify-center rounded-pi-sm transition-colors';
        if (!this.isEditable()) {
            return `${base} cursor-not-allowed text-pi-text-disabled`;
        }
        return active
            ? `${base} cursor-pointer bg-pi-bg-selected text-pi-primary`
            : `${base} cursor-pointer text-pi-text-secondary hover:bg-pi-surface-hover hover:text-pi-text`;
    }

    protected preventToolbarMouseDown(event: MouseEvent): void {
        event.preventDefault();
    }

    protected toggleSizeDropdown(): void {
        if (!this.isEditable()) return;
        this.sizeDropdownOpen.update((v) => !v);
    }

    protected applyTextSize(key: PI_EDITOR_TEXT_SIZE_KEY): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;

        editorEl.focus();
        this.sizeDropdownOpen.set(false);

        if (key === 'h1' || key === 'h2' || key === 'h3') {
            this._document.execCommand('formatBlock', false, key);
            this._clearSizeClassesFromSelectionBlock(editorEl);
        } else if (key === 'base') {
            this._document.execCommand('formatBlock', false, 'p');
            this._clearSizeClassesFromSelectionBlock(editorEl);
        } else {
            const className = key === 'sm' ? 'pi-text-sm' : 'pi-text-lg';
            const sel = this._document.getSelection();
            if (sel && sel.rangeCount > 0 && !sel.getRangeAt(0).collapsed) {
                const range = sel.getRangeAt(0);
                const span = this._document.createElement('span');
                span.className = className;
                const contents = range.extractContents();
                span.appendChild(contents);
                range.insertNode(span);
                range.selectNodeContents(span);
                sel.removeAllRanges();
                sel.addRange(range);
            } else {
                this._document.execCommand('formatBlock', false, 'p');
                const block = this._findEnclosingBlock(editorEl);
                if (block) {
                    block.classList.remove('pi-text-sm', 'pi-text-base', 'pi-text-lg', 'pi-text-xl');
                    block.classList.add(className);
                }
            }
        }

        this._commitFromDom();
    }

    protected execFormat(
        command: 'bold' | 'italic' | 'underline' | 'strikeThrough' | 'insertUnorderedList' | 'insertOrderedList' | 'undo' | 'redo'
    ): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();
        this._document.execCommand(command, false);
        this._commitFromDom();
    }

    protected toggleBlockquote(): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();
        const nextTag = this._toolbarState().blockquote ? 'p' : 'blockquote';
        this._document.execCommand('formatBlock', false, nextTag);
        this._commitFromDom();
    }

    protected clearFormatting(): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();
        this._document.execCommand('removeFormat', false);
        this._document.execCommand('formatBlock', false, 'p');
        this._clearSizeClassesFromSelectionBlock(editorEl);
        this._commitFromDom();
    }

    // Boundary 1: Sanitize pasted HTML or convert plain text safely
    protected onPaste(event: ClipboardEvent): void {
        event.preventDefault();
        if (!this._isBrowser || !this.isEditable()) return;

        const html = event.clipboardData?.getData('text/html') ?? '';
        const text = event.clipboardData?.getData('text/plain') ?? '';

        if (html) {
            const cleanHtml = sanitizeEditorHtml(html, true);
            if (cleanHtml) {
                const parsed = new DOMParser().parseFromString(cleanHtml, 'text/html');
                const frag = this._document.createDocumentFragment();
                while (parsed.body.firstChild) {
                    frag.appendChild(this._document.importNode(parsed.body.firstChild, true));
                }
                this._insertFragmentAtSelection(frag);
            }
        } else if (text) {
            this._insertFragmentAtSelection(createSafeTextFragment(text, this._document));
        }

        this._commitFromDom();
    }

    // Boundary 2: Block HTML/file drops; allow plain text only
    protected onDrop(event: DragEvent): void {
        event.preventDefault();
        if (!this._isBrowser || !this.isEditable()) return;

        const plain = event.dataTransfer?.getData('text/plain') ?? '';
        if (plain) {
            this._insertFragmentAtSelection(createSafeTextFragment(plain, this._document));
            this._commitFromDom();
        }
    }

    // Boundary 3: Sanitize editor HTML on input before committing model/CVA
    protected onInput(): void {
        this._commitFromDom();
    }

    protected onFocus(): void {
        this._focused.set(true);
        this._refreshToolbarState();
    }

    protected onBlur(): void {
        this._focused.set(false);
        this._onTouched();
    }

    protected onSelectionSync(): void {
        this._refreshToolbarState();
    }

    writeValue(value: string | null): void {
        const raw = value ?? '';
        const clean = this._isBrowser ? sanitizeEditorHtml(raw, true) : raw;
        this.value.set(clean);
        this._syncValueToDom(clean);
    }

    registerOnChange(fn: (value: string) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    private _commitFromDom(): void {
        if (!this._isBrowser) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;

        const raw = editorEl.innerHTML;
        let clean = sanitizeEditorHtml(raw, true);

        const isEmptyContent =
            clean === '<br>' ||
            clean === '<p><br></p>' ||
            clean === '<div><br></div>' ||
            (editorEl.textContent?.trim() === '' && !/<(ul|ol|blockquote|h1|h2|h3)\b/i.test(clean));

        if (isEmptyContent) {
            clean = '';
        }

        if (clean !== raw) {
            editorEl.innerHTML = clean;
        }

        if (clean !== this.value()) {
            this.value.set(clean);
            this._onChange(clean);
        }

        this._refreshToolbarState();
    }

    private _syncValueToDom(cleanHtml: string): void {
        if (!this._isBrowser) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        if (editorEl.innerHTML !== cleanHtml) {
            editorEl.innerHTML = cleanHtml;
        }
    }

    private _insertFragmentAtSelection(fragment: DocumentFragment): void {
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();

        const sel = this._document.getSelection();
        if (!sel || sel.rangeCount === 0) {
            editorEl.appendChild(fragment);
            return;
        }

        const range = sel.getRangeAt(0);
        if (!editorEl.contains(range.commonAncestorContainer)) {
            editorEl.appendChild(fragment);
            return;
        }

        range.deleteContents();
        const lastNode = fragment.lastChild;
        range.insertNode(fragment);
        if (lastNode) {
            range.setStartAfter(lastNode);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
        }
    }

    private _findEnclosingBlock(editorEl: HTMLElement): HTMLElement | null {
        const sel = this._document.getSelection();
        let node: Node | null = sel?.anchorNode ?? null;
        while (node && node !== editorEl) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                const el = node as HTMLElement;
                const tag = el.tagName.toLowerCase();
                if (['p', 'div', 'h1', 'h2', 'h3', 'blockquote', 'li'].includes(tag)) {
                    return el;
                }
            }
            node = node.parentNode;
        }
        return null;
    }

    private _clearSizeClassesFromSelectionBlock(editorEl: HTMLElement): void {
        const block = this._findEnclosingBlock(editorEl);
        if (block) {
            block.classList.remove('pi-text-sm', 'pi-text-base', 'pi-text-lg', 'pi-text-xl');
        }
    }

    private _refreshToolbarState(): void {
        if (!this._isBrowser) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;

        const query = (cmd: string): boolean => {
            try {
                return this._document.queryCommandState(cmd);
            } catch {
                return false;
            }
        };

        let blockquote = false;
        let sizeKey: PI_EDITOR_TEXT_SIZE_KEY = 'base';
        const sel = this._document.getSelection();
        let node: Node | null = sel?.anchorNode ?? null;

        while (node && node !== editorEl) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                const el = node as HTMLElement;
                const tag = el.tagName.toLowerCase();
                if (tag === 'blockquote') blockquote = true;
                if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
                    sizeKey = tag;
                } else if (el.classList.contains('pi-text-sm')) {
                    sizeKey = 'sm';
                } else if (el.classList.contains('pi-text-lg')) {
                    sizeKey = 'lg';
                }
            }
            node = node.parentNode;
        }

        this._toolbarState.set({
            bold: query('bold'),
            italic: query('italic'),
            underline: query('underline'),
            strike: query('strikeThrough'),
            ul: query('insertUnorderedList'),
            ol: query('insertOrderedList'),
            blockquote,
            sizeKey,
        });
    }
}

export { PiEditorComponent as PiEditor };
