import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import {
    IPiNotificationArgs,
    IPiNotificationItem,
    IPiNotificationOptions,
    PiToastCloseReason,
    PiToastPlacement,
} from './notification.types';

interface IPendingNotificationEntry {
    readonly resolve: (reason: PiToastCloseReason) => void;
    timer?: ReturnType<typeof setTimeout>;
}

@Injectable({ providedIn: 'root' })
export class PiNotificationService {
    private readonly _platformId = inject(PLATFORM_ID);
    private _nextId = 1;
    private readonly _items = signal<readonly IPiNotificationItem[]>([]);
    private readonly _pending = new Map<number, IPendingNotificationEntry>();

    readonly notifications = this._items.asReadonly();

    info(
        title: string,
        description = '',
        argsOrDuration?: number | IPiNotificationArgs
    ): Promise<PiToastCloseReason> {
        return this._openWithArgs('info', title, description, argsOrDuration, 4500);
    }

    success(
        title: string,
        description = '',
        argsOrDuration?: number | IPiNotificationArgs
    ): Promise<PiToastCloseReason> {
        return this._openWithArgs('success', title, description, argsOrDuration, 4500);
    }

    warning(
        title: string,
        description = '',
        argsOrDuration?: number | IPiNotificationArgs
    ): Promise<PiToastCloseReason> {
        return this._openWithArgs('warning', title, description, argsOrDuration, 5000);
    }

    error(
        title: string,
        description = '',
        argsOrDuration?: number | IPiNotificationArgs
    ): Promise<PiToastCloseReason> {
        return this._openWithArgs('error', title, description, argsOrDuration, 0);
    }

    open(
        options: IPiNotificationOptions,
        args?: IPiNotificationArgs
    ): Promise<PiToastCloseReason> {
        const id = this._nextId++;
        const placement: PiToastPlacement =
            args?.placement ?? options.placement ?? 'top-right';
        const closable = args?.closable ?? options.closable ?? true;
        const duration = args?.duration ?? options.duration ?? options.durationMs ?? 4500;

        const item: IPiNotificationItem = {
            ...options,
            id,
            type: options.type ?? 'info',
            placement,
            closable,
        };
        this._items.update((list) => [...list, item]);

        return new Promise<PiToastCloseReason>((resolve) => {
            const entry: IPendingNotificationEntry = { resolve };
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
        this._items.update((list) => list.filter((n) => n.id !== id));
    }

    clear(): void {
        for (const entry of this._pending.values()) {
            if (entry.timer !== undefined) clearTimeout(entry.timer);
            entry.resolve('manual');
        }
        this._pending.clear();
        this._items.set([]);
    }

    private _openWithArgs(
        type: IPiNotificationItem['type'],
        title: string,
        description: string,
        argsOrDuration: number | IPiNotificationArgs | undefined,
        fallbackDuration: number
    ): Promise<PiToastCloseReason> {
        if (typeof argsOrDuration === 'number') {
            return this.open({ type, title, description, duration: argsOrDuration });
        }
        return this.open(
            {
                type,
                title,
                description,
                duration: argsOrDuration?.duration ?? fallbackDuration,
                placement: argsOrDuration?.placement,
                closable: argsOrDuration?.closable,
            },
            argsOrDuration
        );
    }
}
