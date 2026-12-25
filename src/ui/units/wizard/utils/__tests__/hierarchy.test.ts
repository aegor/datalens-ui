import type {Field} from 'shared';

import {getOrderedHierarchyFields} from '../hierarchy';

const field = (guid: string, datasetId = 'dataset') =>
    ({guid, title: guid, datasetId, valid: true}) as Field;

test('retains chart subtotals and column settings while reordering with fresh dataset fields', () => {
    const previous = {
        ...field('A'),
        subTotalsSettings: {enabled: true},
        columnSettings: {width: {mode: 'pixel', value: '100'}},
    } as Field;
    const fields = [field('A'), field('B'), field('C')];
    const result = getOrderedHierarchyFields({
        titles: ['C', 'A', 'B'],
        fields,
        previousFields: [previous],
    });
    expect(result.map((item) => item.guid)).toEqual(['C', 'A', 'B']);
    expect(result[1].subTotalsSettings).toEqual({enabled: true});
    expect(result[1].columnSettings).toEqual(previous.columnSettings);
    expect(result[0].subTotalsSettings).toBeUndefined();
    expect(fields[0].subTotalsSettings).toBeUndefined();
});

test('uses current validity and does not copy settings from another dataset', () => {
    const previous = {...field('A'), subTotalsSettings: {enabled: true}} as Field;
    const invalid = {...field('A'), valid: false};
    expect(
        getOrderedHierarchyFields({titles: ['A'], fields: [invalid], previousFields: [previous]})[0]
            .valid,
    ).toBe(false);
    expect(
        getOrderedHierarchyFields({
            titles: ['A'],
            fields: [field('A', 'other')],
            previousFields: [previous],
        })[0].subTotalsSettings,
    ).toBeUndefined();
});
