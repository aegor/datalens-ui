import type {ChartkitCell, PivotData, PivotField} from '../types';

// Only offer collapse when the backend supplied the group's actual aggregate.
// Summing visible cells would give incorrect averages, distinct counts, etc.
export function attachPivotRowGroups({
    rows,
    pivotData,
    fieldsItemIdMap,
}: {
    rows: {cells: ChartkitCell[]}[];
    pivotData: PivotData;
    fieldsItemIdMap: Record<string, PivotField>;
}) {
    const paths = pivotData.rows.map(({header}) => {
        const path: unknown[] = [];
        let subtotal = false;
        for (const cell of header) {
            const value = cell?.[0];
            if (!value) {
                break;
            }
            const field = fieldsItemIdMap[value[1]];
            if (field?.item_type === 'placeholder') {
                subtotal = true;
                break;
            }
            if (field?.field_type !== 'DIMENSION') {
                break;
            }
            path.push([field.id, value[0]]);
        }
        return {path, subtotal};
    });
    const groups = new Set(
        paths
            .filter(({path, subtotal}) => subtotal && path.length)
            .map(({path}) => JSON.stringify(path)),
    );
    paths.forEach(({path, subtotal}, rowIndex) => {
        path.forEach((_, index) => {
            const id = JSON.stringify(path.slice(0, index + 1));
            const cell = rows[rowIndex]?.cells[index];
            if (groups.has(id) && cell && cell.type !== 'markup') {
                cell.pivotGroup = {id, subtotal: subtotal && index === path.length - 1};
            }
        });
    });
}
