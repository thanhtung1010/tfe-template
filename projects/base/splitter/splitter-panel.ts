import {
    ChangeDetectionStrategy,
    Component,
    TemplateRef,
    booleanAttribute,
    input,
    model,
    viewChild,
} from '@angular/core';

@Component({
    selector: 'pi-splitter-panel',
    templateUrl: './splitter-panel.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-splitter-panel',
    },
})
export class SplitterPanelComponent {
    readonly panelTemplate = viewChild.required<TemplateRef<unknown>>('panelTpl');

    readonly size = model<number | string | undefined>(undefined);
    readonly min = input<number | string | undefined>(undefined);
    readonly max = input<number | string | undefined>(undefined);
    readonly collapsible = input(false, { transform: booleanAttribute });
    readonly resizable = input(true, { transform: booleanAttribute });
}
