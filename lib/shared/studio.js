export const STUDIO_FORMAT_VERSION = 1;
export const STUDIO_MAX_WORKFLOWS = 100;
export const STUDIO_MAX_NODES = 200;
export const STUDIO_MAX_EDGES = 500;
export const STUDIO_MAX_NAME = 120;
export const STUDIO_MAX_DESCRIPTION = 2000;
export const STUDIO_MAX_TITLE = 160;
export const STUDIO_MAX_FIELD_TEXT = 20_000;
export const STUDIO_MAX_BRANCHES = 8;
export const STUDIO_MAX_FORM_FIELDS = 24;
export const STUDIO_MAX_LOG_ENTRIES = 400;
export const STUDIO_MAX_RUNS = 200;
export const STUDIO_MAX_TOOLS = 40;
export const STUDIO_MAX_TOOL_PARAMS = 16;
export const STUDIO_MAX_TOOL_NAME = 80;
export const STUDIO_MAX_TOOL_DESCRIPTION = 600;
export const NODE_CATEGORIES = ['source', 'control', 'action'];
export const PRIMITIVES = [
    'event',
    'router',
    'call',
    'end',
    'human',
    'agent',
    'action',
];
export const FIELD_TYPES = [
    'text',
    'textarea',
    'number',
    'boolean',
    'select',
    'date',
    'file',
    'form',
    'branches',
];
export const FORM_FIELD_TYPES = ['text', 'textarea', 'number', 'date', 'select'];
export const BRANCH_OPERATORS = [
    'equals',
    'not_equals',
    'contains',
    'gt',
    'gte',
    'lt',
    'lte',
    'exists',
];
export const TOOL_HANDLERS = ['log', 'http', 'agent'];
export function isTerminalRun(status) {
    return status === 'completed' || status === 'failed' || status === 'cancelled';
}
export function isActiveNode(status) {
    return status === 'running'
        || status === 'awaiting-human'
        || status === 'awaiting-event';
}
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function clipText(value, max = 120) {
    const text = typeof value === 'string' ? value.trim() : '';
    if (text === '')
        return '';
    return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}
export function parseFormFields(value) {
    if (!Array.isArray(value))
        return [];
    const fields = [];
    for (const entry of value.slice(0, STUDIO_MAX_FORM_FIELDS)) {
        if (!isRecord(entry))
            continue;
        const key = typeof entry.key === 'string' ? entry.key.trim() : '';
        const label = typeof entry.label === 'string' ? entry.label.trim() : '';
        if (key === '' || label === '')
            continue;
        const type = FORM_FIELD_TYPES.includes(entry.type)
            ? entry.type
            : 'text';
        const options = Array.isArray(entry.options)
            ? entry.options
                .filter(isRecord)
                .map(option => ({
                value: typeof option.value === 'string' ? option.value : '',
                label: typeof option.label === 'string' ? option.label : '',
            }))
                .filter(option => option.value !== '' && option.label !== '')
            : [];
        fields.push({
            key,
            label,
            type,
            ...(entry.required === true ? { required: true } : {}),
            ...(typeof entry.placeholder === 'string' ? { placeholder: entry.placeholder } : {}),
            ...(typeof entry.defaultValue === 'string' ? { defaultValue: entry.defaultValue } : {}),
            ...(options.length === 0 ? {} : { options }),
        });
    }
    return fields;
}
export function parseBranches(value) {
    if (!Array.isArray(value))
        return [];
    const branches = [];
    for (const entry of value.slice(0, STUDIO_MAX_BRANCHES)) {
        if (!isRecord(entry))
            continue;
        const id = typeof entry.id === 'string' ? entry.id.trim() : '';
        const label = typeof entry.label === 'string' ? entry.label.trim() : '';
        if (id === '' || label === '')
            continue;
        const operator = BRANCH_OPERATORS.includes(entry.operator)
            ? entry.operator
            : 'equals';
        branches.push({
            id,
            label,
            field: typeof entry.field === 'string' ? entry.field : '',
            operator,
            value: typeof entry.value === 'string' ? entry.value : '',
            ...(entry.isDefault === true ? { isDefault: true } : {}),
        });
    }
    return branches;
}
