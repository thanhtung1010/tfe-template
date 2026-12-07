import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, from, map, of, shareReplay, tap } from 'rxjs';
import { IPiSvgLoaderConfig, PI_SVG_LOADER_CONFIG } from './svg-loader.tokens';

@Injectable({
    providedIn: 'root',
})
export class SvgLoaderService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _http = inject(HttpClient, { optional: true });
    private readonly _config = inject(PI_SVG_LOADER_CONFIG, { optional: true });

    private readonly _cache = new Map<string, string>();
    private readonly _inProgressRequests = new Map<string, Observable<string>>();
    private readonly _loadedSprites = new Set<string>();
    private readonly _loadingSprites = new Map<string, Observable<void>>();
    private readonly _inlineIcons = signal<ReadonlyMap<string, string>>(
        this._buildInitialIcons(this._config)
    );

    readonly spriteSymbols = signal<readonly string[]>([]);
    readonly defaultSize: number | string = this._config?.defaultSize ?? '1em';

    registerIcon(name: string, svg: string): void {
        const sanitized = this.sanitizeSvg(svg);
        if (!sanitized) return;

        this._inlineIcons.update((current) => {
            if (current.get(name) === sanitized) return current;
            const next = new Map(current);
            next.set(name, sanitized);
            return next;
        });
    }

    registerIcons(icons: Readonly<Record<string, string>>): void {
        this._inlineIcons.update((current) => {
            const next = new Map(current);
            let changed = false;

            for (const [name, svg] of Object.entries(icons)) {
                const sanitized = this.sanitizeSvg(svg);
                if (sanitized && next.get(name) !== sanitized) {
                    next.set(name, sanitized);
                    changed = true;
                }
            }

            return changed ? next : current;
        });
    }

    getInlineIcon(name: string): string | undefined {
        return this._inlineIcons().get(name);
    }

    resolveUrl(src: string): string {
        if (!src) return '';
        if (
            src.startsWith('http://') ||
            src.startsWith('https://') ||
            src.startsWith('//') ||
            src.startsWith('/') ||
            src.startsWith('data:')
        ) {
            return src;
        }

        const baseUrl = this._config?.baseUrl ?? '';
        if (!baseUrl) return src;
        const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
        return `${normalizedBase}${src}`;
    }

    resolveSymbolId(name: string): string {
        const prefix = this._config?.symbolPrefix ?? '';
        if (!prefix || name.startsWith(prefix)) {
            return name;
        }
        return `${prefix}${name}`;
    }

    getSvg(url: string): Observable<string> {
        if (!url || !isPlatformBrowser(this._platformId)) {
            return of('');
        }

        const cached = this._cache.get(url);
        if (cached !== undefined) {
            return of(cached);
        }

        const existingRequest = this._inProgressRequests.get(url);
        if (existingRequest) {
            return existingRequest;
        }

        const source$ = this._http
            ? this._http.get(url, { responseType: 'text' })
            : from(
                  fetch(url).then((response) => {
                      if (!response.ok) {
                          throw new Error(`Failed to fetch SVG (${response.status}): ${url}`);
                      }
                      return response.text();
                  })
              );

        const request$ = source$.pipe(
            map((raw) => this.sanitizeSvg(raw)),
            tap((sanitized) => {
                if (sanitized) {
                    this._cache.set(url, sanitized);
                }
            }),
            catchError(() => of('')),
            finalize(() => this._inProgressRequests.delete(url)),
            shareReplay(1)
        );

        this._inProgressRequests.set(url, request$);
        return request$;
    }

    loadSprite(url: string): Observable<void> {
        if (!url || !isPlatformBrowser(this._platformId)) {
            return of(void 0);
        }

        if (this._loadedSprites.has(url)) {
            return of(void 0);
        }

        const existingLoad = this._loadingSprites.get(url);
        if (existingLoad) {
            return existingLoad;
        }

        const load$ = this.getSvg(url).pipe(
            tap((sanitizedSvg) => {
                if (!sanitizedSvg) return;
                this._injectSpriteIntoDom(sanitizedSvg, url);
                this._loadedSprites.add(url);
            }),
            map(() => void 0),
            finalize(() => this._loadingSprites.delete(url)),
            shareReplay(1)
        );

        this._loadingSprites.set(url, load$);
        return load$;
    }

    loadConfiguredSprites(): void {
        const spriteUrls = this._config?.spriteUrls;
        if (!spriteUrls?.length || !isPlatformBrowser(this._platformId)) {
            return;
        }

        for (const url of spriteUrls) {
            this.loadSprite(url).subscribe();
        }
    }

    sanitizeSvg(raw: string): string {
        if (!raw) return '';

        const normalizedRaw = raw
            .trim()
            .replace(/^<svg\b([^>]*)>/i, (match, attrs: string) => {
                let updatedAttrs = attrs.replace(/\s+hidden(?=\s|>|$)/gi, ' aria-hidden="true"');
                if (!/\bxmlns\s*=/i.test(updatedAttrs)) {
                    updatedAttrs = ` xmlns="http://www.w3.org/2000/svg"${updatedAttrs}`;
                }
                return `<svg${updatedAttrs}>`;
            });

        if (isPlatformBrowser(this._platformId) && typeof DOMParser !== 'undefined') {
            const doc = new DOMParser().parseFromString(normalizedRaw, 'image/svg+xml');
            if (doc.querySelector('parsererror')) {
                return '';
            }

            const svg = doc.documentElement;
            if (!svg || svg.nodeName.toLowerCase() !== 'svg') {
                return '';
            }

            this._stripUnsafeNodesAndAttributes(svg);
            return svg.outerHTML;
        }

        return raw
            .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
            .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
            .replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, '')
            .replace(/\s(href|xlink:href)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, '');
    }

    private _buildInitialIcons(config: IPiSvgLoaderConfig | null): Map<string, string> {
        const map = new Map<string, string>();
        if (!config?.icons) return map;

        for (const [name, svg] of Object.entries(config.icons)) {
            const sanitized = this.sanitizeSvg(svg);
            if (sanitized) {
                map.set(name, sanitized);
            }
        }
        return map;
    }

    private _stripUnsafeNodesAndAttributes(root: Element): void {
        const unsafeNodes = root.querySelectorAll('script, foreignObject, iframe, object, embed');
        for (const node of Array.from(unsafeNodes)) {
            node.remove();
        }

        const allElements = [root, ...Array.from(root.querySelectorAll('*'))];
        for (const el of allElements) {
            for (const attr of Array.from(el.attributes)) {
                const name = attr.name.toLowerCase();
                const value = attr.value.trim().toLowerCase();
                if (name.startsWith('on')) {
                    el.removeAttribute(attr.name);
                } else if (
                    (name === 'href' || name === 'xlink:href') &&
                    (value.startsWith('javascript:') || value.startsWith('data:text/html'))
                ) {
                    el.removeAttribute(attr.name);
                }
            }
        }
    }

    private _injectSpriteIntoDom(sanitizedSvg: string, url: string): void {
        const body = this._document.body;
        if (!body) return;

        let container = body.querySelector<HTMLElement>('div[data-pi-svg-sprites="true"]');
        if (!container) {
            container = this._document.createElement('div');
            container.setAttribute('data-pi-svg-sprites', 'true');
            container.setAttribute('aria-hidden', 'true');
            container.style.position = 'absolute';
            container.style.width = '0';
            container.style.height = '0';
            container.style.overflow = 'hidden';
            container.style.pointerEvents = 'none';
            body.insertBefore(container, body.firstChild);
        }

        const parsed = new DOMParser().parseFromString(sanitizedSvg, 'image/svg+xml');
        const svg = parsed.documentElement;
        if (!svg || svg.nodeName.toLowerCase() !== 'svg') return;

        const importedSvg = this._document.importNode(svg, true);
        importedSvg.setAttribute('data-sprite-url', url);
        importedSvg.setAttribute('aria-hidden', 'true');
        importedSvg.style.display = 'none';
        container.appendChild(importedSvg);

        const symbolEls = Array.from(importedSvg.querySelectorAll('symbol[id]'));
        if (symbolEls.length > 0) {
            const ids = symbolEls
                .map((el) => el.getAttribute('id') ?? '')
                .filter((id) => id.length > 0);
            this.spriteSymbols.update((existing) => {
                const merged = new Set([...existing, ...ids]);
                return Array.from(merged);
            });
        }
    }
}
