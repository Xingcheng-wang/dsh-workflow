/** Read one optional cordis service without widening the Context type. */
export function service(ctx, name) {
    return ctx.get(name);
}
export function clip(text, max) {
    return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}
/** Select a display string from a localized value. */
export function localizedText(value, fallback = '') {
    if (typeof value === 'string')
        return clip(value, 300);
    if (typeof value === 'object' && value !== null) {
        const record = value;
        for (const key of ['zh-CN', 'zh', 'en']) {
            const candidate = record[key];
            if (typeof candidate === 'string' && candidate.trim() !== '') {
                return clip(candidate, 300);
            }
        }
        const first = Object.values(record).find(item => typeof item === 'string');
        if (typeof first === 'string')
            return clip(first, 300);
    }
    return fallback;
}
export function errorMessage(error) {
    return error instanceof Error && error.message !== ''
        ? error.message
        : String(error);
}
/** Reject when `work` does not settle before `ms`, or when the parent aborts. */
export function withDeadline(work, parent, ms) {
    return new Promise((resolve, reject) => {
        let settled = false;
        let timer;
        const finish = (settle) => {
            if (settled)
                return;
            settled = true;
            if (timer !== undefined)
                clearTimeout(timer);
            parent.removeEventListener('abort', onAbort);
            settle();
        };
        const onAbort = () => finish(() => reject(parent.reason instanceof Error ? parent.reason : new Error('aborted')));
        if (parent.aborted) {
            onAbort();
            return;
        }
        timer = setTimeout(() => finish(() => reject(new Error(`timed out after ${ms} ms`))), ms);
        parent.addEventListener('abort', onAbort, { once: true });
        work.then(value => finish(() => resolve(value)), error => finish(() => reject(error)));
    });
}
