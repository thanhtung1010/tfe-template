export const PI_EDITOR_ALLOWED_TAGS: ReadonlySet<string> = new Set([
    'p',
    'br',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'h1',
    'h2',
    'h3',
    'blockquote',
    'span',
    'div',
]);

export const PI_EDITOR_STRIPPED_SUBTREE_TAGS: ReadonlySet<string> = new Set([
    'script',
    'style',
    'iframe',
    'object',
    'embed',
    'svg',
    'math',
    'form',
    'input',
    'textarea',
    'button',
    'select',
    'link',
    'meta',
    'base',
    'template',
    'noscript',
]);

export const PI_EDITOR_ALLOWED_CLASSES: ReadonlySet<string> = new Set([
    'pi-text-sm',
    'pi-text-base',
    'pi-text-lg',
    'pi-text-xl',
]);

const VOID_TAGS: ReadonlySet<string> = new Set(['br']);

function escapeHtmlSsr(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeNodeInto(node: Node, targetParent: Node, doc: Document): void {
    if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? '';
        if (text) {
            targetParent.appendChild(doc.createTextNode(text));
        }
        return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
        return;
    }

    const el = node as Element;
    const tag = el.tagName.toLowerCase();

    if (PI_EDITOR_STRIPPED_SUBTREE_TAGS.has(tag)) {
        return;
    }

    if (PI_EDITOR_ALLOWED_TAGS.has(tag)) {
        const cleanEl = doc.createElement(tag);
        const classAttr = el.getAttribute('class');
        if (classAttr) {
            const validClasses = classAttr
                .split(/\s+/)
                .filter((token) => PI_EDITOR_ALLOWED_CLASSES.has(token));
            if (validClasses.length > 0) {
                cleanEl.setAttribute('class', validClasses.join(' '));
            }
        }

        if (!VOID_TAGS.has(tag)) {
            const children = Array.from(el.childNodes);
            for (const child of children) {
                sanitizeNodeInto(child, cleanEl, doc);
            }
        }

        targetParent.appendChild(cleanEl);
        return;
    }

    // Unwrap unknown/disallowed tags (preserve sanitized children only)
    const children = Array.from(el.childNodes);
    for (const child of children) {
        sanitizeNodeInto(child, targetParent, doc);
    }
}

/**
 * Pure allowlist HTML sanitizer for PiEditor.
 * Parses via DOMParser in the browser (no script execution) and rebuilds safe nodes.
 */
export function sanitizeEditorHtml(html: string, isBrowser: boolean): string {
    if (!html) return '';

    if (!isBrowser || typeof DOMParser === 'undefined') {
        const withoutDangerousBlocks = html
            .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
        return escapeHtmlSsr(withoutDangerousBlocks);
    }

    const parsedDoc = new DOMParser().parseFromString(html, 'text/html');
    const outDoc = parsedDoc.implementation.createHTMLDocument('');
    const container = outDoc.createElement('div');

    for (const child of Array.from(parsedDoc.body.childNodes)) {
        sanitizeNodeInto(child, container, outDoc);
    }

    return container.innerHTML;
}

/**
 * Converts plain text into a safe DocumentFragment containing only text nodes and <br>.
 */
export function createSafeTextFragment(text: string, doc: Document): DocumentFragment {
    const fragment = doc.createDocumentFragment();
    const lines = text.split(/\r\n|\r|\n/);
    lines.forEach((line, index) => {
        if (index > 0) {
            fragment.appendChild(doc.createElement('br'));
        }
        if (line.length > 0) {
            fragment.appendChild(doc.createTextNode(line));
        }
    });
    return fragment;
}
