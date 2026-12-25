import type {DrillDownData, Field} from '../../../../../../../../shared';
import {DATASET_FIELD_TYPES, IS_NULL_FILTER_TEMPLATE} from '../../../../../../../../shared';
import {attachPivotDrillDown} from '../helpers/drill-down';
import type {ChartkitCell, PivotData, PivotField} from '../types';

const fieldsItemIdMap: Record<string, PivotField> = {
    0: {
        id: 'category',
        title: 'Category',
        legend_item_id: 0,
        item_type: 'dimension',
        field_type: 'DIMENSION',
        data_type: DATASET_FIELD_TYPES.STRING,
        role_spec: {role: 'data'},
    },
    1: {
        id: 'total',
        title: 'Total',
        legend_item_id: 1,
        item_type: 'placeholder',
        field_type: 'DIMENSION',
        data_type: DATASET_FIELD_TYPES.STRING,
        role_spec: {role: 'total'},
    },
};
const drillDownData: DrillDownData = {
    fields: [{guid: 'category'}, {guid: 'product'}] as Field[],
    level: 0,
    filters: ['', ''],
    breadcrumbs: ['Category', 'Product'],
};

function prepare(axis: 'rows' | 'columns', value: string | null = 'Furniture') {
    const pivotData: PivotData = {
        order: [],
        columns: axis === 'columns' ? [[[[value as string, 0, 0]]]] : [[]],
        rows: [
            {header: axis === 'rows' ? [[[value as string, 0, 0]]] : [], values: [[['42', 2, 2]]]},
        ],
    };
    const header: ChartkitCell = {
        value,
        onClick: {action: 'setParams', args: {_sortRowMeta: 'sort'}},
        sortDirection: 'asc',
    };
    const measure: ChartkitCell = {value: 42};
    const rows = [{cells: axis === 'rows' ? [header, measure] : [measure]}];
    return {rows, pivotData, fieldsItemIdMap, drillDownData};
}

describe('pivot drilldown', () => {
    test.each(['rows', 'columns'] as const)('drills using raw %s dimensions', (axis) => {
        const args = prepare(axis, '2026-12-11');
        attachPivotDrillDown(args);
        expect(args.rows[0].cells.every((cell) => cell.drillDownFilterValue === '2026-12-11')).toBe(
            true,
        );
    });

    test.each(['rows', 'columns'] as const)('uses a null filter for %s', (axis) => {
        const args = prepare(axis, null);
        attachPivotDrillDown(args);
        expect(args.rows[0].cells.at(-1)?.drillDownFilterValue).toBe(IS_NULL_FILTER_TEMPLATE);
    });

    test('drilldown takes precedence over active row header sorting', () => {
        const args = prepare('rows');
        attachPivotDrillDown(args);
        expect(args.rows[0].cells[0].onClick).toBeUndefined();
        expect(args.rows[0].cells[0].sortDirection).toBeUndefined();
    });

    test.each([undefined, {...drillDownData, level: 1}])(
        'preserves sorting when drilldown is unavailable',
        (data) => {
            const args = {...prepare('rows'), drillDownData: data};
            attachPivotDrillDown(args);
            expect(args.rows[0].cells[0].onClick?.args).toEqual({_sortRowMeta: 'sort'});
            expect(
                args.rows[0].cells.every((cell) => cell.drillDownFilterValue === undefined),
            ).toBe(true);
        },
    );

    test.each(['rows', 'columns'] as const)('does not drill through %s totals', (axis) => {
        const args = prepare(axis);
        if (axis === 'rows') {
            args.pivotData.rows[0].header.push([['', 1, 1]]);
            args.rows[0].cells.splice(1, 0, {value: 'Total', isTotalCell: true});
        } else {
            args.pivotData.columns[0].push([['', 1, 1]]);
        }
        attachPivotDrillDown(args);
        expect(args.rows[0].cells.every((cell) => cell.drillDownFilterValue === undefined)).toBe(
            true,
        );
    });

    test('does not attach another row member to a grouped ancestor', () => {
        const args = prepare('rows');
        args.pivotData.rows[0].header.unshift([['Parent', 3, 3]]);
        args.rows[0].cells.unshift({value: 'Parent'});
        attachPivotDrillDown(args);
        expect(args.rows[0].cells[0].drillDownFilterValue).toBeUndefined();
        expect(args.rows[0].cells[1].drillDownFilterValue).toBe('Furniture');
    });

    test('keeps markup and missing intersections non-interactive', () => {
        const args = prepare('rows');
        args.rows[0].cells[0].type = 'markup';
        args.pivotData.rows[0].values[0] = null;
        attachPivotDrillDown(args);
        expect(args.rows[0].cells.every((cell) => cell.drillDownFilterValue === undefined)).toBe(
            true,
        );
    });

    test('keeps empty dimension values non-interactive, like flat tables', () => {
        const args = prepare('rows', '');
        attachPivotDrillDown(args);
        expect(args.rows[0].cells.every((cell) => cell.drillDownFilterValue === undefined)).toBe(
            true,
        );
    });

    test('supports numeric zero as a dimension', () => {
        const args = prepare('rows', '0');
        attachPivotDrillDown(args);
        expect(args.rows[0].cells[1].drillDownFilterValue).toBe('0');
    });
});
