import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    model,
} from '@angular/core';
import { IPiCollapseParent, PI_COLLAPSE_PARENT } from './collapse-panel';

@Component({
    selector: 'pi-collapse',
    template: `
        <div [class]="containerClasses()">
            <ng-content />
        </div>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_COLLAPSE_PARENT,
            useExisting: PiCollapse,
        },
    ],
    host: {
        class: 'block w-full',
    },
})
export class PiCollapse implements IPiCollapseParent {
    readonly activeKeys = model<readonly string[]>([]);
    readonly accordion = input(false, { transform: booleanAttribute });
    readonly ghost = input(false, { transform: booleanAttribute });
    readonly animated = input(true, { transform: booleanAttribute });

    protected readonly containerClasses = computed(() =>
        this.ghost()
            ? 'w-full'
            : 'w-full overflow-hidden rounded-pi-lg border border-pi-border bg-pi-surface'
    );

    togglePanel(key: string): void {
        const current = this.activeKeys();
        const exists = current.includes(key);
        if (this.accordion()) {
            this.activeKeys.set(exists ? [] : [key]);
            return;
        }
        this.activeKeys.set(
            exists ? current.filter((k) => k !== key) : [...current, key]
        );
    }
}
