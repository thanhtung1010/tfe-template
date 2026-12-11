import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import {
    IPiMessageArgs,
    IPiMessageItem,
    PI_MESSAGE_TYPE,
    PiToastCloseReason,
    PiToastPlacement,
} from './message.types';

interface IPendingToastEntry {
    readonly resolve: (reason: PiToastCloseReason) => void;
    timer?: ReturnType<typeof setTimeout>;
}

@Injectable({ providedIn: 'root' })
export class PiMessageService {
    private readonly _platformId = inject(PLATFORM_ID);
    private _nextId = 1;
    private readonly _items = signal<readonly IPiMessageItem[]>([]);
    private readonly _pending = new Map<number, IPendingToastEntry>();

    readonly messages = this._items.asReadonly();

    info(content: string, argsOrDuration?: number | IPiMessageArgs): Promise<PiToastCloseReason> {
        return this.open('info', content, argsOrDuration, 3000);
    }

    success(
        content: string,
        argsOrDuration?: number | IPiMessageArgs
    ): Promise<PiToastCloseReason> {
        return this.open('success', content, argsOrDuration, 3000);
    }

    warning(
        content: string,
        argsOrDuration?: number | IPiMessageArgs
    ): Promise<PiToastCloseReason> {
        return this.open('warning', content, argsOrDuration, 3500);
    }

    error(content: string, argsOrDuration?: number | IPiMessageArgs): Promise<PiToastCloseReason> {
        return this.open('error', content, argsOrDuration, 4000);
    }

    loading(
        content: string,
        argsOrDuration?: number | IPiMessageArgs
    ): Promise<PiToastCloseReason> {
        return this.open('loading', content, argsOrDuration, 0);
    }

    open(
        type: PI_MESSAGE_TYPE,
        content: string,
        argsOrDuration?: number | IPiMessageArgs,
        fallbackDuration = 3000
    ): Promise<PiToastCloseReason> {
        const id = this._nextId++;
        const isObj = typeof argsOrDuration === 'object' && argsOrDuration !== null;
        const duration =
            typeof argsOrDuration === 'number'
                ? argsOrDuration
                : (argsOrDuration?.duration ?? fallbackDuration);
        const placement: PiToastPlacement = (isObj ? argsOrDuration.placement : undefined) ?? 'top';
        const closable = (isObj ? argsOrDuration.closable : undefined) ?? false;

        this._items.update((list) => [...list, { id, type, content, placement, closable }]);

        return new Promise<PiToastCloseReason>((resolve) => {
            const entry: IPendingToastEntry = { resolve };
            if (duration > 0 && isPlatformBrowser(this._platformId)) {
                entry.timer = setTimeout(() => this.remove(id, 'timeout'), duration);
            }
            this._pending.set(id, entry);
        });
    }

    remove(id: number, reason: PiToastCloseReason = 'manual'): void {
        const entry = this._pending.get(id);
        if (entry) {
            if (entry.timer !== undefined) clearTimeout(entry.timer);
            this._pending.delete(id);
            entry.resolve(reason);
        }
        this._items.update((list) => list.filter((m) => m.id !== id));
    }

    clear(): void {
        for (const entry of this._pending.values()) {
            if (entry.timer !== undefined) clearTimeout(entry.timer);
            entry.resolve('manual');
        }
        this._pending.clear();
        this._items.set([]);
    }
}
