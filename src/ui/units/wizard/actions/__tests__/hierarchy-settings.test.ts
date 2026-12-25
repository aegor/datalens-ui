import type {Field, HierarchyField} from 'shared';
import type {DatalensGlobalState} from 'ui';
import {selectDimensionsByDataset} from 'units/wizard/selectors/dataset';

import {setHierarchies} from '../dataset';

jest.mock('../index', () => ({prepareDataset: jest.fn()}));
jest.mock('units/wizard/selectors/dataset', () => ({selectDimensionsByDataset: jest.fn()}));

test('refreshing hierarchy dataset fields preserves subtotal settings', () => {
    const field = {
        guid: 'field',
        title: 'Current title',
        datasetId: 'dataset',
        valid: true,
    } as Field;
    (selectDimensionsByDataset as jest.Mock).mockReturnValue({dataset: {field}});
    const dispatch = jest.fn();
    const hierarchy = {
        guid: 'hierarchy',
        fields: [{...field, title: 'Old title', subTotalsSettings: {enabled: true}}],
    } as HierarchyField;
    setHierarchies({hierarchies: [hierarchy]})(dispatch, () => ({}) as DatalensGlobalState);
    expect(dispatch.mock.calls[0][0].hierarchies[0].fields[0]).toMatchObject({
        title: 'Current title',
        valid: true,
        subTotalsSettings: {enabled: true},
    });
});
