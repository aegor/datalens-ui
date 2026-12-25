import React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {fireEvent, render, screen, within} from '@testing-library/react';
import type {Field} from 'shared';

import HierarchyEditor from '../HierarchyEditor';

// List virtualization needs layout; browser tests cover the real selector.
jest.mock('@gravity-ui/components', () => ({
    ...jest.requireActual('@gravity-ui/components'),
    ItemSelector: ({
        items,
        renderItemValue,
        onUpdate,
    }: {
        items: Field[];
        renderItemValue: (field: Field) => React.ReactNode;
        onUpdate: (value: string[]) => void;
    }) => (
        <div>
            <button onClick={() => onUpdate([])}>Clear selection</button>
            {items.map((field) => (
                <div key={field.guid}>{renderItemValue(field)}</div>
            ))}
        </div>
    ),
}));

const fields = ['Category', 'Subcategory', 'Product'].map(
    (title) =>
        ({
            title,
            guid: title,
            valid: true,
            data_type: 'string',
        }) as Field,
);

function Editor() {
    const [value, setValue] = React.useState(['Category', 'Product']);
    return (
        <HierarchyEditor
            fields={fields}
            value={value}
            hierarchyName="Products"
            visible={true}
            onChange={setValue}
            onClose={jest.fn()}
            onApply={jest.fn()}
            onHierarchyNameChange={jest.fn()}
        />
    );
}

test('clear then reselect enables Save after two fields, and supports a third level', () => {
    render(
        <ThemeProvider>
            <Editor />
        </ThemeProvider>,
    );
    const dialog = screen.getByTestId('hierarchy-editor');
    const save = within(dialog).getByTestId('dialog-apply-button');
    expect(save).not.toBeDisabled();
    fireEvent.click(within(dialog).getByRole('button', {name: 'Clear selection'}));
    expect(save).toBeDisabled();
    expect(within(dialog).getByRole('status')).toBeVisible();
    fireEvent.click(within(dialog).getByText('Category', {exact: true}));
    expect(save).toBeDisabled();
    fireEvent.click(within(dialog).getByText('Subcategory', {exact: true}));
    expect(save).not.toBeDisabled();
    fireEvent.click(within(dialog).getByText('Product', {exact: true}));
    expect(save).not.toBeDisabled();
});
