import type {DrillDownData} from '../../../../../../../../shared';
import {getTableDrillDownFilterValue} from '../../helpers/drill-down';
import type {ChartkitCell, PivotData, PivotField} from '../types';

import {isRowWithTotals} from './totals';

type Args = {
    rows: {cells: ChartkitCell[]}[];
    pivotData: PivotData;
    fieldsItemIdMap: Record<string, PivotField>;
    drillDownData?: DrillDownData;
};

export function attachPivotDrillDown({rows, pivotData, fieldsItemIdMap, drillDownData}: Args) {
    if (!drillDownData || drillDownData.level >= drillDownData.fields.length - 1) {
        return;
    }

    const field = drillDownData.fields[drillDownData.level];
    if (!field) {
        return;
    }

    const getFilter = (header: PivotData['rows'][number]['header']) => {
        // Aggregated headers do not identify a single member of the hierarchy.
        if (isRowWithTotals(header, fieldsItemIdMap)) {
            return undefined;
        }
        const cell = header.find((item) => item && fieldsItemIdMap[item[0][1]]?.id === field.guid);
        return cell ? getTableDrillDownFilterValue(cell[0][0]) : undefined;
    };

    rows.forEach((row, rowIndex) => {
        const sourceRow = pivotData.rows[rowIndex];
        const rowFilter = getFilter(sourceRow.header);
        row.cells.forEach((cell, cellIndex) => {
            if (cell.isTotalCell || cell.type === 'markup') {
                return;
            }
            const valueIndex = cellIndex - sourceRow.header.length;
            let filter: string | undefined;
            if (valueIndex < 0) {
                const sourceCell = sourceRow.header[cellIndex];
                if (sourceCell && fieldsItemIdMap[sourceCell[0][1]]?.id === field.guid) {
                    filter = rowFilter;
                }
            } else if (sourceRow.values[valueIndex]) {
                const column = pivotData.columns[valueIndex] || [];
                const isTotal = isRowWithTotals([...sourceRow.header, ...column], fieldsItemIdMap);
                if (!isTotal) {
                    filter = rowFilter ?? getFilter(column);
                }
            }

            if (filter) {
                cell.drillDownFilterValue = filter;
                // Row-header sorting otherwise takes precedence over drilldown.
                delete cell.onClick;
                delete cell.sortDirection;
            }
        });
    });
}
