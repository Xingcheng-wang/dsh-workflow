export const TRACKING_QUERY_FIELDS = [
    'bookingNo',
    'blNo',
    'containerNo',
    'vesselName',
    'voyageNo',
    'imo',
    'mmsi',
];
export const TRACKING_QUERY_LABELS = {
    bookingNo: '订舱号',
    blNo: '提单号',
    containerNo: '箱号',
    vesselName: '船名',
    voyageNo: '航次',
    imo: 'IMO',
    mmsi: 'MMSI',
};
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/** Validate the sparse query object accepted by POST /tracking/query. */
export function normalizeTrackingQuery(value) {
    if (!isRecord(value))
        return { ok: false, errors: ['tracking query must be an object'] };
    const errors = [];
    const keys = new Set(TRACKING_QUERY_FIELDS);
    for (const key of Object.keys(value)) {
        if (!keys.has(key))
            errors.push(`unknown tracking field: ${key}`);
    }
    const query = {};
    for (const key of TRACKING_QUERY_FIELDS) {
        const item = value[key];
        if (item === undefined)
            continue;
        if (typeof item !== 'string') {
            errors.push(`${key} must be a string`);
            continue;
        }
        const text = item.trim();
        if (text.length === 0)
            continue;
        if (text.length > 128) {
            errors.push(`${key} is too long`);
            continue;
        }
        query[key] = text;
    }
    if (errors.length > 0)
        return { ok: false, errors };
    if (Object.keys(query).length === 0) {
        return { ok: false, errors: ['至少填写一个查询条件'] };
    }
    return { ok: true, value: query };
}
