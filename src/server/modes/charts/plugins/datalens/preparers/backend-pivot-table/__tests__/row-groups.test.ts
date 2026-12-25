import {DATASET_FIELD_TYPES} from '../../../../../../../../shared';
import {attachPivotRowGroups} from '../helpers/row-groups';
import type {ChartkitCell, PivotData, PivotField} from '../types';

const fieldsItemIdMap: Record<string, PivotField> = Object.fromEntries(
    ['category', 'child', 'total'].map((id, index) => [
        index,
        {
            id,
            title: id,
            legend_item_id: index,
            role_spec: {role: 'data'},
            data_type: DATASET_FIELD_TYPES.STRING,
            field_type: 'DIMENSION',
            item_type: id === 'total' ? 'placeholder' : 'dimension',
        },
    ]),
);

function prepare() {
    const pivotData: PivotData = {
        columns: [],
        order: [],
        rows: [
            {header: [[['A', 0, 0]], [['x', 1, 1]]], values: []},
            {header: [[['A', 0, 0]], [['y', 1, 1]]], values: []},
            {header: [[['A', 0, 0]], [['', 2, 1]]], values: []},
            {header: [[['B', 0, 0]], [['x', 1, 1]]], values: []},
            {header: [[['', 2, 0]], [['', 2, 1]]], values: []},
        ],
    };
    const rows = pivotData.rows.map(({header}) => ({
        cells: header.map((cell): ChartkitCell => ({value: cell?.[0][0]})),
    }));
    return {pivotData, rows, fieldsItemIdMap};
}

test('groups only members with a backend subtotal and does not group grand totals', () => {
    const args = prepare();
    attachPivotRowGroups(args);
    const group = args.rows[0].cells[0].pivotGroup;
    expect(group).toEqual({id: JSON.stringify([['category', 'A']]), subtotal: false});
    expect(args.rows[1].cells[0].pivotGroup).toEqual(group);
    expect(args.rows[2].cells[0].pivotGroup).toEqual({...group, subtotal: true});
    expect(args.rows[3].cells[0].pivotGroup).toBeUndefined();
    expect(args.rows[4].cells[0].pivotGroup).toBeUndefined();
    expect(args.rows[0].cells[1].pivotGroup).toBeUndefined();
});

test('preserves drilldown, sorting and values on grouped cells', () => {
    const args = prepare();
    Object.assign(args.rows[0].cells[0], {
        drillDownFilterValue: 'A',
        onClick: {action: 'setParams', args: {sort: 'asc'}},
    });
    const before = {...args.rows[0].cells[0]};
    attachPivotRowGroups(args);
    expect(args.rows[0].cells[0]).toMatchObject(before);
});

test('does not add controls to a pivot without subtotals', () => {
    const args = prepare();
    args.pivotData.rows = args.pivotData.rows.slice(0, 2);
    args.rows = args.rows.slice(0, 2);
    attachPivotRowGroups(args);
    expect(args.rows.flatMap((row) => row.cells).every((cell) => !cell.pivotGroup)).toBe(true);
});
