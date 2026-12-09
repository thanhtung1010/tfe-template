import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    inject,
    input,
    model,
} from '@angular/core';
import { PiCheckbox } from 'pi/checkbox';
import { IconComponent } from 'pi/icon';
import { IPiTreeNode } from './tree.types';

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
    imports: [IconComponent, PiCheckbox],
    templateUrl: './tree.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block w-full',
    },
})
export class PiTree {

    readonly nodes = input<readonly IPiTreeNode[]>([]);
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly selectable = input(true, { transform: booleanAttribute });
    readonly expandedKeys = model<readonly string[]>([]);
    readonly checkedKeys = model<readonly string[]>([]);
    readonly selectedKey = model<string>('');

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
