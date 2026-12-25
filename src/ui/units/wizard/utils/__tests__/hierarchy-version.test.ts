import type {Field, HierarchyField} from 'shared';

import {versionExtractor} from '../helpers';

const hierarchy = {
    guid: 'hierarchy',
    title: 'Products',
    fields: [{guid: 'category'}, {guid: 'product'}] as Field[],
} as HierarchyField;
const version = (value: HierarchyField) => JSON.stringify({hierarchies: [value]}, versionExtractor);

test('renaming a hierarchy marks chart configuration as changed', () => {
    expect(version({...hierarchy, title: 'New name'})).not.toBe(version(hierarchy));
});

test('changing hierarchy subtotals marks chart configuration as changed', () => {
    const changed = {
        ...hierarchy,
        fields: hierarchy.fields.map((field) => ({...field, subTotalsSettings: {enabled: true}})),
    };
    expect(version(changed)).not.toBe(version(hierarchy));
});

test('reordering fields is a change but reselecting the same fields is not', () => {
    expect(version({...hierarchy, fields: [...hierarchy.fields].reverse()})).not.toBe(
        version(hierarchy),
    );
    expect(version({...hierarchy, fields: hierarchy.fields.map((field) => ({...field}))})).toBe(
        version(hierarchy),
    );
});
