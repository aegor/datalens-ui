import type {TableRow} from 'shared';

// New groups start closed. Keep explicit expansion by stable group identity so
// query refreshes and drilldown do not close the branch the user is exploring.
export function getCollapsedPivotGroups(
    rows: TableRow[],
    expanded: ReadonlySet<string>,
): Set<string> {
    const collapsed = new Set<string>();
    rows.forEach((row) => {
        if (!('cells' in row)) {
            return;
        }
        row.cells.forEach((cell) => {
            const group = typeof cell === 'object' && cell?.pivotGroup;
            if (group && !expanded.has(group.id)) {
                collapsed.add(group.id);
            }
        });
    });
    return collapsed;
}

export function filterPivotRows<T extends TableRow>(
    rows: T[],
    collapsed: ReadonlySet<string>,
): T[] {
    if (!collapsed.size) {
        return rows;
    }
    return rows.filter(
        (row) =>
            !('cells' in row) ||
            !row.cells.some((cell) => {
                const group = typeof cell === 'object' && cell?.pivotGroup;
                return group && collapsed.has(group.id) && !group.subtotal;
            }),
    );
}
