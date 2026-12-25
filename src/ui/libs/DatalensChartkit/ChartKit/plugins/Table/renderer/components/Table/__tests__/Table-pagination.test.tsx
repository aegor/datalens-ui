import React from 'react';

import {ThemeProvider} from '@gravity-ui/uikit';
import {fireEvent, render, screen} from '@testing-library/react';

import type {TableWidgetData} from '../../../../../../../types';
import {Table} from '../Table';

// Supply deterministic layout; retain the real table state, row filtering and paginator.
jest.mock('../usePreparedTableData', () => ({
    usePreparedTableData: ({
        data,
        onTogglePivotGroup,
    }: {
        data: {rows: unknown[]};
        onTogglePivotGroup: (id: string) => void;
    }) => ({
        header: {rows: []},
        footer: {rows: []},
        totalSize: 60,
        body: {
            rows: [
                {
                    id: 'group',
                    index: 0,
                    cells: [
                        {
                            id: 'group',
                            index: 0,
                            content: (
                                <button
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onTogglePivotGroup('A');
                                    }}
                                >
                                    Toggle group
                                </button>
                            ),
                        },
                        {
                            id: 'count',
                            index: 1,
                            content: <span data-qa="visible-rows">{data.rows.length}</span>,
                        },
                    ],
                },
            ],
        },
    }),
}));
jest.mock('../BackgroundTable', () => ({
    BackgroundTable: ({onChangeMinWidth}: {onChangeMinWidth: (sizes: number[]) => void}) => {
        React.useEffect(() => onChangeMinWidth([100]), []);
        return null;
    },
}));

test('collapse keeps the server page range and next-page navigation', () => {
    const onChangeParams = jest.fn();
    const widgetData = {
        config: {paginator: {enabled: true, limit: 100}},
        params: {_page: ['1']},
        data: {
            head: [{name: 'Category', type: 'text'}],
            rows: Array.from({length: 100}, (_, i) => ({
                cells: [
                    {
                        value: String(i),
                        ...(i < 25 ? {pivotGroup: {id: 'A', subtotal: i === 24}} : {}),
                    },
                ],
            })),
        },
    } as unknown as TableWidgetData;
    render(
        <ThemeProvider>
            <Table
                widgetData={widgetData}
                dimensions={{width: 500, height: 300}}
                onChangeParams={onChangeParams}
            />
        </ThemeProvider>,
    );
    const next = screen.getByTestId('chartkit-table-paginator-next-btn');
    const range = screen.getByTestId('chartkit-table-paginator-range');
    const originalRange = range.textContent;
    expect(screen.getByTestId('visible-rows')).toHaveTextContent('76');
    fireEvent.click(screen.getByRole('button', {name: 'Toggle group'}));
    expect(screen.getByTestId('visible-rows')).toHaveTextContent('100');
    fireEvent.click(screen.getByRole('button', {name: 'Toggle group'}));
    expect(screen.getByTestId('visible-rows')).toHaveTextContent('76');
    expect(range.textContent).toBe(originalRange);
    expect(next).toBeEnabled();
    fireEvent.click(next);
    expect(onChangeParams).toHaveBeenCalledWith({_page: '2'});
});
