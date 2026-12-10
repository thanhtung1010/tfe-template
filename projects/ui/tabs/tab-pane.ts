import {
    ChangeDetectionStrategy,
    Component,
    InjectionToken,
    Signal,
    booleanAttribute,
    computed,
    inject,
    input,
} from '@angular/core';

export interface IPiTabsParent {
    readonly resolvedActiveKey: Signal<string>;
    readonly panelEnterClass: Signal<string>;
}

export const PI_TABS_PARENT = new InjectionToken<IPiTabsParent>('PI_TABS_PARENT');

@Component({
    selector: 'pi-tab-pane',
    template: `
        @if (isActive()) {
            <div
                role="tabpanel"
                [attr.aria-labelledby]="'pi-tab-' + key()"
                [animate.enter]="panelEnterClass()"
                class="w-full"
            >
                <ng-content />
            </div>
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'contents',
    },
})
export class PiTabPane {
    private readonly _parent = inject(PI_TABS_PARENT, { optional: true });

    readonly key = input.required<string>();
    readonly label = input.required<string>();
    readonly icon = input<string | undefined>(undefined);
    readonly badge = input<string | undefined>(undefined);
    readonly disabled = input(false, { transform: booleanAttribute });

    protected readonly isActive = computed(() => this._parent?.resolvedActiveKey() === this.key());
    protected readonly panelEnterClass = computed(() => this._parent?.panelEnterClass() ?? '');
}
