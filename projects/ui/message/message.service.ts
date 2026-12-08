import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { IPiMessageItem, PI_MESSAGE_TYPE } from './message.types';

@Injectable({ providedIn: 'root' })
export class PiMessageService {
    private readonly _platformId = inject(PLATFORM_ID);
    private _nextId = 1;
    private readonly _items = signal<readonly IPiMessageItem[]>([]);

    readonly messages = this._items.asReadonly();

    info(content: string, durationMs = 3000): number {
        return this.open('info', content, durationMs);
    }

    success(content: string, durationMs = 3000): number {
        return this.open('success', content, durationMs);
    }

    warning(content: string, durationMs = 3500): number {
        return this.open('warning', content, durationMs);
    }

    error(content: string, durationMs = 4000): number {
        return this.open('error', content, durationMs);
    }

    loading(content: string, durationMs = 0): number {
        return this.open('loading', content, durationMs);
    }

    open(type: PI_MESSAGE_TYPE, content: string, durationMs = 3000): number {
        const id = this._nextId++;
        this._items.update((list) => [...list, { id, type, content }]);

        if (durationMs > 0 && isPlatformBrowser(this._platformId)) {
            setTimeout(() => this.remove(id), durationMs);
        }
        return id;
    }

    remove(id: number): void {
        this._items.update((list) => list.filter((m) => m.id !== id));
    }

    clear(): void {
        this._items.set([]);
    }
}
