import type {Field} from 'shared';

// Dataset fields provide current validity/schema, while table settings belong to
// the chart and must survive editing/reordering the hierarchy.
export function getOrderedHierarchyFields({
    titles,
    fields,
    previousFields = [],
}: {
    titles: string[];
    fields: Field[];
    previousFields?: Field[];
}): Field[] {
    const byTitle = new Map(fields.map((field) => [field.title, field]));
    return titles.flatMap((title) => {
        const field = byTitle.get(title);
        if (!field) {
            return [];
        }
        const previous = previousFields.find(
            (item) => item.guid === field.guid && item.datasetId === field.datasetId,
        );
        return [
            {
                ...field,
                ...(previous && {
                    columnSettings: previous.columnSettings,
                    subTotalsSettings: previous.subTotalsSettings,
                }),
            },
        ];
    });
}
