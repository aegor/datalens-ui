import {IS_NULL_FILTER_TEMPLATE} from '../../../../../../../shared';

export function getTableDrillDownFilterValue(value: unknown): string | undefined {
    if (value === null) {
        return IS_NULL_FILTER_TEMPLATE;
    }

    if (value === undefined || typeof value === 'object') {
        return undefined;
    }

    return String(value);
}
