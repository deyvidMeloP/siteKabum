import { CategoryNode } from './catalog-contracts';

export function categoryPath(nodes: readonly CategoryNode[], id: number | null): CategoryNode[] {
    const stack = nodes.map(node => ({ node, path: [node] }));
    while (stack.length) {
        const item = stack.pop()!;
        if (item.node.id === id)
            return item.path;
        stack.push(...item.node.children.map(node => ({ node, path: [...item.path, node] })));
    }
    return [];
}
