import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
} from '@angular/core';
import {
    PI_ICON_CHECK,
    PI_ICON_CHEVRON_DOWN,
    PI_ICON_CHEVRON_RIGHT,
    PI_ICON_FILE_TEXT,
    PI_ICON_FOLDER,
    SvgLoaderComponent,
    SvgLoaderService,
} from 'pi/svg-loader';
import { IPiTreeNode } from './tree.types';

const MINUS_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14"/></svg>';

function collectDescendantKeys(node: IPiTreeNode): string[] {
    const keys: string[] = [];
    for (const child of node.children ?? []) {
        if (!child.disabled) keys.push(child.key);
        keys.push(...collectDescendantKeys(child));
    }
    return keys;
}

@Component({
    selector: 'pi-tree',
    imports: [SvgLoaderComponent],
    templateUrl: './tree.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiTree {
    private readonly _svgService = inject(SvgLoaderService);

    readonly nodes = input<readonly IPiTreeNode[]>([]);
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly selectable = input(true, { transform: booleanAttribute });
    readonly expandedKeys = model<readonly string[]>([]);
    readonly checkedKeys = model<readonly string[]>([]);
    readonly selectedKey = model<string>('');

    constructor() {
        this._svgService.registerIcons({
            'pi-chevron-down': PI_ICON_CHEVRON_DOWN,
            'pi-chevron-right': PI_ICON_CHEVRON_RIGHT,
            'pi-check': PI_ICON_CHECK,
            'pi-minus': MINUS_SVG,
            'pi-folder': PI_ICON_FOLDER,
            'pi-file-text': PI_ICON_FILE_TEXT,
        });
    }

    protected readonly visibleRows = computed(() => {
        const expanded = new Set(this.expandedKeys());
        const checked = new Set(this.checkedKeys());
        const selected = this.selectedKey();
        const rows: Array<{
            node: IPiTreeNode;
            depth: number;
            hasChildren: boolean;
            isExpanded: boolean;
            isChecked: boolean;
            isIndeterminate: boolean;
            isSelected: boolean;
            indentPx: number;
        }> = [];

        const walk = (list: readonly IPiTreeNode[], depth: number): void => {
            for (const node of list) {
                const hasChildren = Boolean(node.children?.length);
                const isExpanded = expanded.has(node.key);
                const descendants = collectDescendantKeys(node);
                const checkedDescCount = descendants.filter((k) => checked.has(k)).length;
                const isChecked =
                    checked.has(node.key) ||
                    (hasChildren && descendants.length > 0 && checkedDescCount === descendants.length);
                const isIndeterminate =
                    !isChecked && hasChildren && checkedDescCount > 0 && checkedDescCount < descendants.length;

                rows.push({
                    node,
                    depth,
                    hasChildren,
                    isExpanded,
                    isChecked,
                    isIndeterminate,
                    isSelected: this.selectable() && node.key === selected,
                    indentPx: depth * 20,
                });

                if (hasChildren && isExpanded && node.children) {
                    walk(node.children, depth + 1);
                }
            }
        };

        walk(this.nodes(), 0);
        return rows;
    });

    protected toggleExpand(key: string): void {
        const cur = this.expandedKeys();
        this.expandedKeys.set(
            cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]
        );
    }

    protected toggleCheck(node: IPiTreeNode, currentlyChecked: boolean): void {
        if (node.disabled) return;
        const set = new Set(this.checkedKeys());
        const targets = [node.key, ...collectDescendantKeys(node)];
        for (const k of targets) {
            if (currentlyChecked) set.delete(k);
            else set.add(k);
        }
        this.checkedKeys.set(Array.from(set));
    }

    protected selectNode(node: IPiTreeNode): void {
        if (!this.selectable() || node.disabled) return;
        this.selectedKey.set(node.key);
    }
}
