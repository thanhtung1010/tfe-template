import { NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    booleanAttribute,
    computed,
    input,
    model,
} from '@angular/core';
import { PiCheckbox } from '@pi/data-entry/checkbox';
import { IconComponent } from '@pi/base/icon';
import { IPiTreeNode } from './tree.types';

export interface IPiRenderedTreeNode {
    readonly node: IPiTreeNode;
    readonly key: string;
    readonly title: string;
    readonly iconName: string;
    readonly disabled: boolean;
    readonly depth: number;
    readonly hasChildren: boolean;
    readonly isExpanded: boolean;
    readonly isChecked: boolean;
    readonly isIndeterminate: boolean;
    readonly isSelected: boolean;
    readonly indentPx: number;
    readonly chevronClasses: string;
    readonly children: readonly IPiRenderedTreeNode[];
}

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
    imports: [IconComponent, PiCheckbox, NgTemplateOutlet],
    templateUrl: './tree.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-tree-host',
    },
})
export class PiTree {
    readonly nodes = input<readonly IPiTreeNode[]>([]);
    readonly checkable = input(false, { transform: booleanAttribute });
    readonly selectable = input(true, { transform: booleanAttribute });
    readonly animated = input(true, { transform: booleanAttribute });
    readonly expandedKeys = model<readonly string[]>([]);
    readonly checkedKeys = model<readonly string[]>([]);
    readonly selectedKey = model<string>('');
    readonly expandAriaLabel = input<string>('Toggle expand');
    readonly checkAriaLabel = input<string>('Toggle check');

    protected readonly subtreeGridClasses = computed(() =>
        this.animated()
            ? 'pi-tree-subtree pi-tree-subtree--animated'
            : 'pi-tree-subtree'
    );

    protected readonly renderedTree = computed<readonly IPiRenderedTreeNode[]>(() => {
        const expanded = new Set(this.expandedKeys());
        const checked = new Set(this.checkedKeys());
        const selected = this.selectedKey();
        const isSelectable = this.selectable();
        const isAnimated = this.animated();

        const mapNodes = (list: readonly IPiTreeNode[], depth: number): readonly IPiRenderedTreeNode[] =>
            list.map((node) => {
                const hasChildren = Boolean(node.children?.length);
                const isExpanded = expanded.has(node.key);
                const descendants = collectDescendantKeys(node);
                const checkedDescCount = descendants.filter((k) => checked.has(k)).length;
                const isChecked =
                    checked.has(node.key) ||
                    (hasChildren && descendants.length > 0 && checkedDescCount === descendants.length);
                const isIndeterminate =
                    !isChecked && hasChildren && checkedDescCount > 0 && checkedDescCount < descendants.length;

                return {
                    node,
                    key: node.key,
                    title: node.title,
                    iconName: node.icon || (hasChildren ? 'folder' : 'file-text'),
                    disabled: node.disabled ?? false,
                    depth,
                    hasChildren,
                    isExpanded,
                    isChecked,
                    isIndeterminate,
                    isSelected: isSelectable && node.key === selected,
                    indentPx: depth * 20,
                    chevronClasses: [
                        'pi-tree-chevron',
                        isAnimated ? 'pi-tree-chevron--animated' : '',
                        isExpanded ? 'pi-tree-chevron--expanded' : '',
                    ]
                        .filter(Boolean)
                        .join(' '),
                    children: hasChildren && node.children ? mapNodes(node.children, depth + 1) : [],
                };
            });

        return mapNodes(this.nodes(), 0);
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
