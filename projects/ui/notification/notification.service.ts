import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { IPiNotificationItem, IPiNotificationOptions } from './notification.types';

@Injectable({ providedIn: 'root' })
export class PiNotificationService {
    private readonly _platformId = inject(PLATFORM_ID);
    private _nextId = 1;
    private readonly _items = signal<readonly IPiNotificationItem[]>([]);

    readonly notifications = this._items.asReadonly();

    info(title: string, description = '', durationMs = 4500): number {
        return this.open({ type: 'info', title, description, durationMs });
    }

    success(title: string, description = '', durationMs = 4500): number {
        return this.open({ type: 'success', title, description, durationMs });
    }

    warning(title: string, description = '', durationMs = 5000): number {
        return this.open({ type: 'warning', title, description, durationMs });
    }

    error(title: string, description = '', durationMs = 0): number {
        return this.open({ type: 'error', title, description, durationMs });
    }

    open(options: IPiNotificationOptions): number {
        const id = this._nextId++;
        const item: IPiNotificationItem = {
            ...options,
            id,
            type: options.type ?? 'info',
        };
        this._items.update((list) => [...list, item]);

        const duration = options.durationMs ?? 4500;
        if (duration > 0 && isPlatformBrowser(this._platformId)) {
            setTimeout(() => this.remove(id), duration);
        }
        return id;
    }

    remove(id: number): void {
        this._items.update((list) => list.filter((n) => n.id !== id));
    }

    clear(): void {
        this._items.set([]);
    }
}
