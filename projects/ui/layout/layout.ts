import {
    ChangeDetectionStrategy,
    Component,
    computed,
    contentChildren,
    input,
} from '@angular/core';
import { SiderComponent } from './sider';

@Component({
    selector: 'pi-layout',
    templateUrl: './layout.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class LayoutComponent {
    private readonly _siders = contentChildren(SiderComponent);

    readonly hasSider = input<boolean | undefined>(undefined);

    protected readonly resolvedHasSider = computed(
        () => this.hasSider() ?? this._siders().length > 0
    );

    protected readonly hostClasses = computed(() =>
        this.resolvedHasSider()
            ? 'flex flex-1 min-w-0 min-h-0 flex-row bg-pi-bg text-pi-text'
            : 'flex flex-1 min-w-0 min-h-0 flex-col bg-pi-bg text-pi-text'
    );
}
