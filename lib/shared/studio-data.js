export function isDatasetMeta(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const record = value;
    return typeof record.id === 'string'
        && typeof record.name === 'string'
        && Array.isArray(record.columns)
        && Array.isArray(record.preview)
        && typeof record.rowCount === 'number';
}
