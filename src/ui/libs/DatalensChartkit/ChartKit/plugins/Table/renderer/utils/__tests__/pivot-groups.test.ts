import type {TableCellsRow} from 'shared';

import {filterPivotRows, getCollapsedPivotGroups} from '../pivot-groups';

const row = (groups: {id: string; subtotal: boolean}[], value: number): TableCellsRow => ({
    cells: [...groups.map((pivotGroup) => ({value: pivotGroup.id, pivotGroup})), {value}],
});

test('collapse retains actual aggregate, other groups, and the original data', () => {
    const rows = [
        row([{id: 'A', subtotal: false}], 10),
        row([{id: 'A', subtotal: false}], 30),
        row([{id: 'A', subtotal: true}], 20),
        row([{id: 'B', subtotal: false}], 100),
    ];
    expect(filterPivotRows(rows, new Set(['A']))).toEqual([rows[2], rows[3]]);
    expect(rows).toHaveLength(4);
    expect(filterPivotRows(rows, new Set())).toBe(rows);
});

test('nested collapse keeps only its own subtotal; parent collapse hides child subtotals too', () => {
    const parent = {id: 'A', subtotal: false};
    const rows = [
        row([parent, {id: 'A/x', subtotal: false}], 3),
        row([parent, {id: 'A/x', subtotal: true}], 3),
        row([{id: 'A', subtotal: true}], 3),
    ];
    expect(filterPivotRows(rows, new Set(['A/x']))).toEqual([rows[1], rows[2]]);
    expect(filterPivotRows(rows, new Set(['A', 'A/x']))).toEqual([rows[2]]);
});

test('ordinary table rows are unaffected', () => {
    const rows = [{cells: [{value: 1}]}, {cells: ['text']}];
    expect(filterPivotRows(rows, new Set(['A']))).toEqual(rows);
});

test('initial view contains every root subtotal; opening a root reveals its children only', () => {
    const parent = {id: 'A', subtotal: false};
    const rows = [
        row([parent, {id: 'A/x', subtotal: false}], 2),
        row([parent, {id: 'A/x', subtotal: true}], 2),
        row([parent, {id: 'A/y', subtotal: false}], 3),
        row([parent, {id: 'A/y', subtotal: true}], 3),
        row([{id: 'A', subtotal: true}], 5),
        row([{id: 'B', subtotal: false}], 7),
        row([{id: 'B', subtotal: true}], 7),
    ];
    const visible = (expanded: string[]) =>
        filterPivotRows(rows, getCollapsedPivotGroups(rows, new Set(expanded)));
    expect(visible([])).toEqual([rows[4], rows[6]]);
    expect(visible(['A'])).toEqual([rows[1], rows[3], rows[4], rows[6]]);
    expect(visible(['A', 'A/x'])).toEqual([rows[0], rows[1], rows[3], rows[4], rows[6]]);
    expect(visible(['A/x'])).toEqual([rows[4], rows[6]]);
});

test('known expanded groups remain open after a new data response; new groups start closed', () => {
    const rows = [row([{id: 'A', subtotal: true}], 5), row([{id: 'B', subtotal: true}], 7)];
    expect(getCollapsedPivotGroups(rows, new Set(['A']))).toEqual(new Set(['B']));
});
