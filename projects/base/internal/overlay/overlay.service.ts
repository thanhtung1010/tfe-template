import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import {
    IOverlayDismissOptions,
    IOverlayPosition,
    PI_OVERLAY_PLACEMENT,
} from './overlay.types';

@Injectable({ providedIn: 'root' })
export class PiOverlayService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private _scrollLockCount = 0;
    private _previousOverflow = '';
    private _lastClick: { x: number; y: number } | null = null;
    private _lastClickTimer: ReturnType<typeof setTimeout> | null = null;

    constructor() {
        if (this.isBrowser) {
            this._document.addEventListener(
                'click',
                (event: MouseEvent) => {
                    if (event.clientX === 0 && event.clientY === 0 && event.detail === 0) {
                        this._lastClick = null;
                        return;
                    }
                    this._lastClick = { x: event.clientX, y: event.clientY };
                    if (this._lastClickTimer !== null) {
                        clearTimeout(this._lastClickTimer);
                    }
                    this._lastClickTimer = setTimeout(() => {
                        this._lastClick = null;
                        this._lastClickTimer = null;
                    }, 150);
                },
                { capture: true, passive: true }
            );
        }
    }

    get isBrowser(): boolean {
        return isPlatformBrowser(this._platformId);
    }

    computePosition(
        triggerEl: HTMLElement,
        panelEl: HTMLElement,
        preferred: PI_OVERLAY_PLACEMENT = 'bottom-start',
        offset = 8
    ): IOverlayPosition {
        if (!this.isBrowser) {
            return { top: 0, left: 0, placement: preferred, ...this._getPlacementMeta(preferred) };
        }

        const triggerRect = triggerEl.getBoundingClientRect();
        const panelRect = panelEl.getBoundingClientRect();
        const vw = this._document.documentElement.clientWidth;
        const vh = this._document.documentElement.clientHeight;

        const coords = this._calcCoords(triggerRect, panelRect, preferred, offset);
        let { top, left } = coords;
        let finalPlacement = preferred;

        // Flip vertically if clipped
        if (preferred.startsWith('bottom') && top + panelRect.height > vh - 8 && triggerRect.top > panelRect.height + offset) {
            finalPlacement = preferred.replace('bottom', 'top') as PI_OVERLAY_PLACEMENT;
            ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
        } else if (preferred.startsWith('top') && top < 8 && vh - triggerRect.bottom > panelRect.height + offset) {
            finalPlacement = preferred.replace('top', 'bottom') as PI_OVERLAY_PLACEMENT;
            ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
        }

        // Flip horizontally if clipped
        if (preferred === 'right' && left + panelRect.width > vw - 8 && triggerRect.left > panelRect.width + offset) {
            finalPlacement = 'left';
            ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
        } else if (preferred === 'left' && left < 8 && vw - triggerRect.right > panelRect.width + offset) {
            finalPlacement = 'right';
            ({ top, left } = this._calcCoords(triggerRect, panelRect, finalPlacement, offset));
        }

        // Clamp within viewport margins
        left = Math.max(8, Math.min(left, vw - panelRect.width - 8));
        top = Math.max(8, Math.min(top, vh - panelRect.height - 8));

        return {
            top: Math.round(top),
            left: Math.round(left),
            placement: finalPlacement,
            ...this._getPlacementMeta(finalPlacement),
        };
    }

    getClickOriginForElement(panelEl: HTMLElement): string {
        if (!this.isBrowser || !this._lastClick) {
            return 'center';
        }
        const parentRect = panelEl.offsetParent?.getBoundingClientRect();
        const unscaledLeft = parentRect
            ? parentRect.left + panelEl.offsetLeft
            : panelEl.getBoundingClientRect().left;
        const unscaledTop = parentRect
            ? parentRect.top + panelEl.offsetTop
            : panelEl.getBoundingClientRect().top;
        const originX = Math.round(this._lastClick.x - unscaledLeft);
        const originY = Math.round(this._lastClick.y - unscaledTop);
        return `${originX}px ${originY}px`;
    }

    private _getPlacementMeta(placement: PI_OVERLAY_PLACEMENT): {
        transformOrigin: string;
        axis: 'x' | 'y';
    } {
        switch (placement) {
            case 'bottom':
                return { transformOrigin: 'top center', axis: 'y' };
            case 'bottom-start':
                return { transformOrigin: 'top left', axis: 'y' };
            case 'bottom-end':
                return { transformOrigin: 'top right', axis: 'y' };
            case 'top':
                return { transformOrigin: 'bottom center', axis: 'y' };
            case 'top-start':
                return { transformOrigin: 'bottom left', axis: 'y' };
            case 'top-end':
                return { transformOrigin: 'bottom right', axis: 'y' };
            case 'left':
                return { transformOrigin: 'right center', axis: 'x' };
            case 'right':
                return { transformOrigin: 'left center', axis: 'x' };
        }
    }

    bindDismiss(options: IOverlayDismissOptions): () => void {
        if (!this.isBrowser) {
            return () => undefined;
        }

        const closeOnOutside = options.closeOnOutsideClick ?? true;
        const closeOnEscape = options.closeOnEscape ?? true;

        const onPointerDown = (event: PointerEvent): void => {
            if (!closeOnOutside) return;
            const target = event.target as Node | null;
            if (!target) return;
            if (options.panelEl.contains(target)) return;
            if (options.triggerEl && options.triggerEl.contains(target)) return;
            options.onDismiss();
        };

        const onKeyDown = (event: KeyboardEvent): void => {
            if (closeOnEscape && event.key === 'Escape') {
                options.onDismiss();
            }
        };

        this._document.addEventListener('pointerdown', onPointerDown, true);
        this._document.addEventListener('keydown', onKeyDown, true);

        return () => {
            this._document.removeEventListener('pointerdown', onPointerDown, true);
            this._document.removeEventListener('keydown', onKeyDown, true);
        };
    }

    lockScroll(): () => void {
        if (!this.isBrowser) {
            return () => undefined;
        }

        const body = this._document.body;
        if (this._scrollLockCount === 0) {
            this._previousOverflow = body.style.overflow;
            body.style.overflow = 'hidden';
        }
        this._scrollLockCount += 1;

        let released = false;
        return () => {
            if (released) return;
            released = true;
            this._scrollLockCount = Math.max(0, this._scrollLockCount - 1);
            if (this._scrollLockCount === 0) {
                body.style.overflow = this._previousOverflow;
            }
        };
    }

    private _calcCoords(
        trigger: DOMRect,
        panel: DOMRect,
        placement: PI_OVERLAY_PLACEMENT,
        offset: number
    ): { top: number; left: number } {
        switch (placement) {
            case 'top':
                return {
                    top: trigger.top - panel.height - offset,
                    left: trigger.left + (trigger.width - panel.width) / 2,
                };
            case 'top-start':
                return { top: trigger.top - panel.height - offset, left: trigger.left };
            case 'top-end':
                return { top: trigger.top - panel.height - offset, left: trigger.right - panel.width };
            case 'bottom':
                return {
                    top: trigger.bottom + offset,
                    left: trigger.left + (trigger.width - panel.width) / 2,
                };
            case 'bottom-start':
                return { top: trigger.bottom + offset, left: trigger.left };
            case 'bottom-end':
                return { top: trigger.bottom + offset, left: trigger.right - panel.width };
            case 'left':
                return {
                    top: trigger.top + (trigger.height - panel.height) / 2,
                    left: trigger.left - panel.width - offset,
                };
            case 'right':
                return {
                    top: trigger.top + (trigger.height - panel.height) / 2,
                    left: trigger.right + offset,
                };
        }
    }
}
