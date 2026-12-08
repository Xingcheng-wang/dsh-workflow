export const PRESET_IDS = [
    'quote',
    'contact',
    'timeline',
    'document',
];
export const PRESET_META = [
    {
        id: 'quote',
        name: '报价记录与比价',
        short: '报价',
        description: '记录货代报价、船期、时效与目的港费用，并排比较。',
    },
    {
        id: 'contact',
        name: '货代与联系人库',
        short: '联系人',
        description: '保存联系人、公司、优势航线与合作状态。',
    },
    {
        id: 'timeline',
        name: '状态时间线与提醒',
        short: '时间线',
        description: '跟踪问过、报过、在谈、合作过等状态与下一步动作。',
    },
    {
        id: 'document',
        name: '单证清单与附件',
        short: '单证',
        description: '核对发票、装箱单、订舱确认与报关资料，并保存附件。',
    },
];
export const DOCUMENT_ITEMS = [
    { id: 'invoice', name: '商业发票' },
    { id: 'packing', name: '装箱单' },
    { id: 'booking', name: '订舱确认' },
    { id: 'customs', name: '报关资料' },
];
export const MAX_PRESET_PAYLOAD_BYTES = 16 * 1024;
export const MAX_PRESET_NOTE = 1000;
export const MAX_DOCUMENT_ITEMS = 20;
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const ATTACHMENT_MIME_TYPES = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'application/zip',
];
export function attachmentMime(name, declared) {
    const normalized = declared.trim().toLowerCase();
    if (ATTACHMENT_MIME_TYPES.includes(normalized)) {
        return normalized;
    }
    const ext = name.trim().toLowerCase().split('.').pop() ?? '';
    const byExtension = {
        pdf: 'application/pdf',
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        txt: 'text/plain',
        zip: 'application/zip',
    };
    return byExtension[ext];
}
export const CONTACT_STATUS_LABELS = {
    new: '新联系人',
    contacted: '已联系',
    quoted: '已报价',
    cooperating: '合作中',
    unsuitable: '不合适',
};
export const TIMELINE_STATUS_LABELS = {
    asked: '问过',
    quoted: '报过',
    negotiating: '在谈',
    cooperating: '合作过',
    unsuitable: '不合适',
};
export function emptyPresetMap() {
    return { quote: false, contact: false, timeline: false, document: false };
}
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function checkKeys(value, allowed, label, errors) {
    const set = new Set(allowed);
    for (const key of Object.keys(value)) {
        if (!set.has(key))
            errors.push(`${label}包含未知字段：${key}`);
    }
}
function readString(value, label, max, errors, required = false) {
    if (value === undefined) {
        if (required)
            errors.push(`${label}不能为空`);
        return '';
    }
    if (typeof value !== 'string') {
        errors.push(`${label}必须是字符串`);
        return '';
    }
    const text = value.trim();
    if (required && text.length === 0)
        errors.push(`${label}不能为空`);
    if (text.length > max)
        errors.push(`${label}最多 ${max} 个字符`);
    return text;
}
function readNumber(value, label, errors, options = {}) {
    if (value === undefined) {
        if (options.required)
            errors.push(`${label}不能为空`);
        return 0;
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        errors.push(`${label}必须是有效数字`);
        return 0;
    }
    if (options.integer === true && !Number.isInteger(value)) {
        errors.push(`${label}必须是整数`);
    }
    if (options.min !== undefined && value < options.min) {
        errors.push(`${label}不能小于 ${options.min}`);
    }
    if (options.max !== undefined && value > options.max) {
        errors.push(`${label}不能大于 ${options.max}`);
    }
    return value;
}
function readDate(value, label, errors) {
    if (value === undefined)
        return '';
    if (typeof value !== 'string') {
        errors.push(`${label}必须是日期字符串`);
        return '';
    }
    const text = value.trim();
    if (text === '')
        return '';
    if (Number.isNaN(Date.parse(text)))
        errors.push(`${label}不是有效日期`);
    return text;
}
function valid(value, errors) {
    return errors.length === 0 ? { ok: true, value } : { ok: false, errors };
}
function payloadBytes(value) {
    try {
        return new TextEncoder().encode(JSON.stringify(value)).byteLength;
    }
    catch {
        return Number.POSITIVE_INFINITY;
    }
}
export function normalizePresetMap(value) {
    if (!isRecord(value))
        return { ok: false, errors: ['信息收集开关必须是对象'] };
    const errors = [];
    checkKeys(value, PRESET_IDS, '信息收集开关', errors);
    const result = {
        quote: false,
        contact: false,
        timeline: false,
        document: false,
    };
    for (const id of PRESET_IDS) {
        if (typeof value[id] !== 'boolean') {
            errors.push(`信息收集开关 ${id} 必须是布尔值`);
        }
        else {
            result[id] = value[id];
        }
    }
    return valid(result, errors);
}
/** Lenient loader for old process/run files: unknown or missing values mean off. */
export function presetMapFrom(value) {
    const result = { ...emptyPresetMap() };
    if (!isRecord(value))
        return result;
    for (const id of PRESET_IDS) {
        if (value[id] === true)
            result[id] = true;
    }
    return result;
}
export function effectivePresetMap(processMap, stepPresets) {
    const result = { ...processMap };
    for (const id of PRESET_IDS) {
        const override = stepPresets?.[id];
        if (typeof override === 'boolean')
            result[id] = override;
    }
    return result;
}
export function enabledPresetIds(map) {
    return PRESET_IDS.filter(id => map[id]);
}
export function presetMeta(id) {
    return PRESET_META.find(item => item.id === id) ?? PRESET_META[0];
}
export function presetRecordSchema(id) {
    return `preset-${id}`;
}
export function presetIdFromSchema(schemaId) {
    return PRESET_IDS.find(id => presetRecordSchema(id) === schemaId);
}
export function validatePresetPayload(presetId, value) {
    if (!isRecord(value))
        return { ok: false, errors: ['记录内容必须是对象'] };
    const result = presetId === 'quote'
        ? validateQuote(value)
        : presetId === 'contact'
            ? validateContact(value)
            : presetId === 'timeline'
                ? validateTimeline(value)
                : validateDocument(value);
    if (!result.ok)
        return result;
    if (payloadBytes(result.value) > MAX_PRESET_PAYLOAD_BYTES) {
        return {
            ok: false,
            errors: [`记录内容不能超过 ${MAX_PRESET_PAYLOAD_BYTES} 字节`],
        };
    }
    return result;
}
function validateQuote(value) {
    const errors = [];
    checkKeys(value, [
        'forwarder', 'carrier', 'price', 'currency', 'route', 'schedule',
        'transitDays', 'destinationFee', 'validUntil', 'note',
    ], '报价', errors);
    const forwarder = readString(value.forwarder, '货代/船司', 200, errors, true);
    const carrier = readString(value.carrier, '承运人', 200, errors);
    const price = readNumber(value.price, '价格', errors, {
        required: true, min: 0, max: 100_000_000,
    });
    let currency = 'USD';
    if (value.currency !== undefined) {
        if (value.currency === 'USD' || value.currency === 'CNY') {
            currency = value.currency;
        }
        else {
            errors.push('币种只能是 USD 或 CNY');
        }
    }
    const route = readString(value.route, '航线', 200, errors);
    const schedule = readString(value.schedule, '船期', 200, errors);
    const transitDays = readNumber(value.transitDays, '时效', errors, {
        integer: true, min: 0, max: 365,
    });
    const destinationFee = readNumber(value.destinationFee, '目的港费用', errors, {
        min: 0, max: 100_000_000,
    });
    const validUntil = readDate(value.validUntil, '有效期', errors);
    const note = readString(value.note, '备注', MAX_PRESET_NOTE, errors);
    const payload = {
        forwarder, carrier, price, currency, route, schedule,
        transitDays, destinationFee, validUntil, note,
    };
    return valid(payload, errors);
}
function validateContact(value) {
    const errors = [];
    checkKeys(value, ['name', 'company', 'routes', 'status', 'note'], '联系人', errors);
    const name = readString(value.name, '联系人', 200, errors, true);
    const company = readString(value.company, '公司', 200, errors);
    const routes = readString(value.routes, '优势航线', 200, errors);
    let status = 'contacted';
    if (value.status !== undefined) {
        if (value.status === 'new' || value.status === 'contacted'
            || value.status === 'quoted' || value.status === 'cooperating'
            || value.status === 'unsuitable') {
            status = value.status;
        }
        else {
            errors.push('联系人状态无效');
        }
    }
    const note = readString(value.note, '备注', MAX_PRESET_NOTE, errors);
    const payload = { name, company, routes, status, note };
    return valid(payload, errors);
}
function validateTimeline(value) {
    const errors = [];
    checkKeys(value, ['status', 'nextAction', 'remindAt', 'note'], '时间线', errors);
    let status = 'asked';
    if (value.status !== undefined) {
        if (value.status === 'asked' || value.status === 'quoted'
            || value.status === 'negotiating' || value.status === 'cooperating'
            || value.status === 'unsuitable') {
            status = value.status;
        }
        else {
            errors.push('时间线状态无效');
        }
    }
    const nextAction = readString(value.nextAction, '下一步动作', 500, errors);
    const remindAt = readDate(value.remindAt, '提醒时间', errors);
    const note = readString(value.note, '备注', MAX_PRESET_NOTE, errors);
    const payload = { status, nextAction, remindAt, note };
    return valid(payload, errors);
}
function validateDocument(value) {
    const errors = [];
    checkKeys(value, ['items', 'note'], '单证清单', errors);
    const known = new Map(DOCUMENT_ITEMS.map(item => [item.id, item.name]));
    const checked = new Map();
    if (value.items !== undefined) {
        if (!Array.isArray(value.items)) {
            errors.push('单证清单必须是数组');
        }
        else if (value.items.length > MAX_DOCUMENT_ITEMS) {
            errors.push(`单证清单不能超过 ${MAX_DOCUMENT_ITEMS} 项`);
        }
        else {
            for (const item of value.items) {
                if (!isRecord(item)) {
                    errors.push('单证清单项必须是对象');
                    continue;
                }
                checkKeys(item, ['id', 'checked'], '单证清单项', errors);
                if (typeof item.id !== 'string' || !known.has(item.id)) {
                    errors.push('单证清单项 id 无效');
                    continue;
                }
                if (typeof item.checked !== 'boolean') {
                    errors.push('单证清单项 checked 必须是布尔值');
                    continue;
                }
                if (checked.has(item.id)) {
                    errors.push(`单证清单项重复：${item.id}`);
                    continue;
                }
                checked.set(item.id, item.checked);
            }
        }
    }
    const items = DOCUMENT_ITEMS.map(item => ({
        id: item.id,
        checked: checked.get(item.id) ?? false,
    }));
    const note = readString(value.note, '备注', MAX_PRESET_NOTE, errors);
    const payload = { items, note };
    return valid(payload, errors);
}
