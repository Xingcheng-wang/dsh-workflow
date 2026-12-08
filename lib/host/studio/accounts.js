import { createHmac, randomBytes, randomUUID, scrypt, timingSafeEqual, } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write';
import { createTradeAccountTools } from '../../shared/studio-trade-tools.js';
import { normalizeCustomTool, normalizeCustomTools, } from '../../shared/studio-tools.js';
import { STUDIO_ACCOUNT_DEMO_ID as DEMO_ACCOUNT_ID, STUDIO_ACCOUNT_GUEST_ID as GUEST_ACCOUNT_ID, STUDIO_ACCOUNT_MAX_ACCOUNTS, STUDIO_ACCOUNT_MAX_NAME, STUDIO_ACCOUNT_MAX_PASSWORD, STUDIO_ACCOUNT_MIN_PASSWORD, } from '../../shared/studio-account.js';
export const STUDIO_ACCOUNT_COOKIE = 'tf_account_session';
export const STUDIO_ACCOUNT_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1_000;
const ACCOUNT_FORMAT_VERSION = 1;
const TRADE_TOOL_SEED_VERSION = 2;
const OBSOLETE_TRADE_TOOL_IDS = new Set([
    'trade-quote-compare',
    'trade-route-optimize',
    'trade-route-recheck',
    'trade-doc-check',
    'trade-review-archive',
]);
const DEMO_ACCOUNT_NAME = 'K';
const DEMO_ACCOUNT_PASSWORD = 'K';
const ACCOUNT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const HEX_32_BYTES = /^[a-f0-9]{64}$/;
const HEX_16_BYTES = /^[a-f0-9]{32}$/;
const HEX_64_BYTES = /^[a-f0-9]{128}$/;
const MAX_ACCOUNT_FILE_BYTES = 4 * 1024 * 1024;
const LOCK_WAIT_MS = 5_000;
export class StudioAccountError extends Error {
    code;
    details;
    constructor(code, message, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'StudioAccountError';
    }
}
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isDateString(value) {
    return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}
function nameKeyOf(name) {
    return name.toLocaleLowerCase('en-US');
}
function normalizeAccountName(value) {
    if (typeof value !== 'string') {
        throw new StudioAccountError('invalid-input', '请输入账户名');
    }
    const name = value.trim().normalize('NFKC');
    if (name.length < 1 || name.length > STUDIO_ACCOUNT_MAX_NAME) {
        throw new StudioAccountError('invalid-input', `账户名需要 1-${STUDIO_ACCOUNT_MAX_NAME} 个字符`);
    }
    if (/[\u0000-\u001f\u007f]/.test(name)) {
        throw new StudioAccountError('invalid-input', '账户名不能包含控制字符');
    }
    return name;
}
function normalizePassword(value) {
    if (typeof value !== 'string'
        || value.length < STUDIO_ACCOUNT_MIN_PASSWORD
        || value.length > STUDIO_ACCOUNT_MAX_PASSWORD) {
        throw new StudioAccountError('invalid-input', `密码需要 ${STUDIO_ACCOUNT_MIN_PASSWORD}-${STUDIO_ACCOUNT_MAX_PASSWORD} 个字符`);
    }
    return value;
}
function derivePassword(password, saltHex) {
    return new Promise((resolve, reject) => {
        scrypt(password, Buffer.from(saltHex, 'hex'), 64, (error, key) => {
            if (error !== null) {
                reject(error);
            }
            else {
                resolve(key.toString('hex'));
            }
        });
    });
}
function equalHex(left, right) {
    if (!HEX_64_BYTES.test(left) || !HEX_64_BYTES.test(right))
        return false;
    const leftBytes = Buffer.from(left, 'hex');
    const rightBytes = Buffer.from(right, 'hex');
    return leftBytes.length === rightBytes.length
        && timingSafeEqual(leftBytes, rightBytes);
}
function tokenPayload(account, expiresAt) {
    return Buffer.from(JSON.stringify({
        v: 1,
        a: account.id,
        e: expiresAt,
        pv: account.passwordVersion,
    })).toString('base64url');
}
function parseStoredAccount(value) {
    if (!isRecord(value))
        return { ok: false, errors: ['账户必须是对象'] };
    const errors = [];
    const id = typeof value.id === 'string' ? value.id : '';
    if (!ACCOUNT_ID_PATTERN.test(id))
        errors.push('账户 ID 无效');
    let name = '';
    try {
        name = normalizeAccountName(value.name);
    }
    catch (error) {
        errors.push(error instanceof Error ? error.message : '账户名无效');
    }
    const salt = value.salt === null
        ? null
        : typeof value.salt === 'string' && HEX_16_BYTES.test(value.salt)
            ? value.salt
            : undefined;
    const hash = value.hash === null
        ? null
        : typeof value.hash === 'string' && HEX_64_BYTES.test(value.hash)
            ? value.hash
            : undefined;
    if (salt === undefined)
        errors.push('账户 salt 无效');
    if (hash === undefined)
        errors.push('账户 hash 无效');
    if (id === GUEST_ACCOUNT_ID && (salt !== null || hash !== null)) {
        errors.push('游客账户不能设置密码');
    }
    if (id !== GUEST_ACCOUNT_ID && (salt === null || hash === null)) {
        errors.push('非游客账户必须设置密码');
    }
    const passwordVersion = Number(value.passwordVersion);
    if (!Number.isInteger(passwordVersion) || passwordVersion < 0) {
        errors.push('账户密码版本无效');
    }
    if (!isDateString(value.createdAt) || !isDateString(value.updatedAt)) {
        errors.push('账户时间戳无效');
    }
    if (errors.length > 0 || salt === undefined || hash === undefined) {
        return { ok: false, errors };
    }
    return {
        ok: true,
        value: {
            id,
            name,
            nameKey: nameKeyOf(name),
            salt,
            hash,
            passwordVersion,
            builtin: value.builtin === true || id === GUEST_ACCOUNT_ID || id === DEMO_ACCOUNT_ID,
            createdAt: value.createdAt,
            updatedAt: value.updatedAt,
        },
    };
}
function parseState(raw) {
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        throw new StudioAccountError('invalid-file', '账户文件不是有效 JSON');
    }
    if (!isRecord(parsed) || parsed.formatVersion !== ACCOUNT_FORMAT_VERSION) {
        throw new StudioAccountError('invalid-file', '账户文件格式无效');
    }
    if (typeof parsed.sessionSecret !== 'string' || !HEX_32_BYTES.test(parsed.sessionSecret)) {
        throw new StudioAccountError('invalid-file', '账户会话密钥无效');
    }
    if (!Array.isArray(parsed.accounts)) {
        throw new StudioAccountError('invalid-file', '账户列表无效');
    }
    const accounts = [];
    const ids = new Set();
    const names = new Set();
    const errors = [];
    for (const entry of parsed.accounts) {
        const result = parseStoredAccount(entry);
        if (!result.ok) {
            errors.push(...result.errors);
            continue;
        }
        if (ids.has(result.value.id))
            errors.push(`账户 ID 重复：${result.value.id}`);
        if (names.has(result.value.nameKey))
            errors.push(`账户名重复：${result.value.name}`);
        ids.add(result.value.id);
        names.add(result.value.nameKey);
        accounts.push(result.value);
    }
    if (errors.length > 0) {
        throw new StudioAccountError('invalid-file', '账户文件包含无效账户', errors);
    }
    const tools = {};
    if (parsed.tools !== undefined && !isRecord(parsed.tools)) {
        throw new StudioAccountError('invalid-file', '账户工具库格式无效');
    }
    if (isRecord(parsed.tools)) {
        for (const [accountId, rawTools] of Object.entries(parsed.tools)) {
            const result = normalizeCustomTools(rawTools);
            if (!result.ok) {
                throw new StudioAccountError('invalid-file', `账户 ${accountId} 的工具库无效`, result.errors);
            }
            tools[accountId] = result.value;
        }
    }
    for (const account of accounts) {
        if (tools[account.id] === undefined)
            tools[account.id] = [];
    }
    const seedVersion = Number(parsed.seedVersion);
    const ownershipVersion = Number(parsed.ownershipVersion);
    return {
        formatVersion: ACCOUNT_FORMAT_VERSION,
        updatedAt: isDateString(parsed.updatedAt) ? parsed.updatedAt : new Date(0).toISOString(),
        sessionSecret: parsed.sessionSecret,
        legacyToolsMigrated: parsed.legacyToolsMigrated === true,
        ownershipVersion: Number.isInteger(ownershipVersion) && ownershipVersion > 0
            ? ownershipVersion
            : 0,
        seedVersion: Number.isInteger(seedVersion) && seedVersion > 0 ? seedVersion : 0,
        accounts,
        tools,
    };
}
export class StudioAccountStore {
    dir;
    file;
    clock;
    idFactory;
    log;
    state;
    loaded = false;
    readyPromise;
    queue = Promise.resolve();
    constructor(options) {
        this.dir = options.dir;
        this.file = join(options.dir, 'accounts.json');
        this.clock = options.now ?? (() => new Date());
        this.idFactory = options.idFactory ?? (() => `acc-${randomUUID()}`);
        this.log = options.log;
    }
    ready() {
        if (this.loaded)
            return Promise.resolve();
        if (this.readyPromise !== undefined)
            return this.readyPromise;
        this.readyPromise = this.load().catch(error => {
            this.readyPromise = undefined;
            throw error;
        });
        return this.readyPromise;
    }
    async getSession(accountId) {
        await this.ready();
        const state = this.requireState();
        const account = state.accounts.find(entry => entry.id === accountId)
            ?? state.accounts.find(entry => entry.id === GUEST_ACCOUNT_ID);
        if (account === undefined) {
            throw new StudioAccountError('not-found', '账户不存在');
        }
        return this.sessionFor(account);
    }
    async login(name, password) {
        await this.ready();
        const state = this.requireState();
        const loginName = normalizeAccountName(name);
        const account = state.accounts.find(entry => entry.nameKey === nameKeyOf(loginName));
        if (account === undefined) {
            throw new StudioAccountError('unauthorized', '账户名或密码不正确');
        }
        if (account.id === GUEST_ACCOUNT_ID) {
            return { accountId: account.id };
        }
        if (account.salt === null || account.hash === null) {
            throw new StudioAccountError('unauthorized', '账户名或密码不正确');
        }
        const derived = await derivePassword(String(password ?? ''), account.salt);
        if (!equalHex(derived, account.hash)) {
            throw new StudioAccountError('unauthorized', '账户名或密码不正确');
        }
        return { accountId: account.id, token: this.issueToken(account) };
    }
    async register(name, password) {
        await this.ready();
        const accountName = normalizeAccountName(name);
        const passwordValue = normalizePassword(password);
        const now = this.clock().toISOString();
        const account = await this.buildStoredAccount(this.idFactory(), accountName, passwordValue, now, false);
        await this.mutate(state => {
            if (state.accounts.some(entry => entry.nameKey === account.nameKey)) {
                throw new StudioAccountError('conflict', '这个账户名已经存在');
            }
            if (state.accounts.some(entry => entry.id === account.id)) {
                throw new StudioAccountError('conflict', '账户 ID 冲突，请重试');
            }
            if (state.accounts.length >= STUDIO_ACCOUNT_MAX_ACCOUNTS) {
                throw new StudioAccountError('conflict', `账户数量不能超过 ${STUDIO_ACCOUNT_MAX_ACCOUNTS} 个`);
            }
            return {
                next: {
                    ...state,
                    accounts: [...state.accounts, account],
                    tools: { ...state.tools, [account.id]: [] },
                },
                result: undefined,
            };
        });
        return { accountId: account.id, token: this.issueToken(account) };
    }
    async changePassword(accountId, currentPassword, newPassword) {
        await this.ready();
        const nextPassword = normalizePassword(newPassword);
        const state = this.requireState();
        const account = state.accounts.find(entry => entry.id === accountId);
        if (account === undefined)
            throw new StudioAccountError('not-found', '账户不存在');
        if (account.id === GUEST_ACCOUNT_ID) {
            throw new StudioAccountError('forbidden', '游客账户没有密码');
        }
        if (account.salt === null || account.hash === null) {
            throw new StudioAccountError('forbidden', '这个账户不能设置密码');
        }
        const derived = await derivePassword(String(currentPassword ?? ''), account.salt);
        if (!equalHex(derived, account.hash)) {
            throw new StudioAccountError('unauthorized', '当前密码不正确');
        }
        const salt = randomBytes(16).toString('hex');
        const hash = await derivePassword(nextPassword, salt);
        await this.mutate(current => {
            const currentAccount = current.accounts.find(entry => entry.id === accountId);
            if (currentAccount === undefined)
                throw new StudioAccountError('not-found', '账户不存在');
            return {
                next: {
                    ...current,
                    accounts: current.accounts.map(entry => entry.id === accountId
                        ? {
                            ...entry,
                            salt,
                            hash,
                            passwordVersion: entry.passwordVersion + 1,
                            updatedAt: this.clock().toISOString(),
                        }
                        : entry),
                },
                result: undefined,
            };
        });
        const updated = this.requireState().accounts.find(entry => entry.id === accountId);
        if (updated === undefined)
            throw new StudioAccountError('not-found', '账户不存在');
        return this.issueToken(updated);
    }
    async verifyPassword(accountId, password) {
        await this.ready();
        const account = this.requireState().accounts.find(entry => entry.id === accountId);
        if (account === undefined)
            throw new StudioAccountError('not-found', '账户不存在');
        if (account.id === GUEST_ACCOUNT_ID || account.builtin) {
            throw new StudioAccountError('forbidden', '内置账户不能注销');
        }
        if (account.salt === null || account.hash === null) {
            throw new StudioAccountError('forbidden', '这个账户不能注销');
        }
        const derived = await derivePassword(String(password ?? ''), account.salt);
        if (!equalHex(derived, account.hash)) {
            throw new StudioAccountError('unauthorized', '密码不正确');
        }
    }
    async deleteAccount(accountId, password) {
        await this.ready();
        const state = this.requireState();
        const account = state.accounts.find(entry => entry.id === accountId);
        if (account === undefined)
            throw new StudioAccountError('not-found', '账户不存在');
        if (account.id === GUEST_ACCOUNT_ID || account.builtin) {
            throw new StudioAccountError('forbidden', '内置账户不能注销');
        }
        if (account.salt === null || account.hash === null) {
            throw new StudioAccountError('forbidden', '这个账户不能注销');
        }
        const derived = await derivePassword(String(password ?? ''), account.salt);
        if (!equalHex(derived, account.hash)) {
            throw new StudioAccountError('unauthorized', '密码不正确');
        }
        await this.mutate(current => {
            const tools = { ...current.tools };
            delete tools[accountId];
            return {
                next: {
                    ...current,
                    accounts: current.accounts.filter(entry => entry.id !== accountId),
                    tools,
                },
                result: undefined,
            };
        });
    }
    async saveTool(accountId, rawTool) {
        await this.ready();
        const parsed = normalizeCustomTool(rawTool);
        if (!parsed.ok) {
            throw new StudioAccountError('invalid-input', '工具定义无效', parsed.errors);
        }
        if (accountId !== DEMO_ACCOUNT_ID && parsed.value.trade === true) {
            throw new StudioAccountError('invalid-input', '外贸工具只能在 K 账户创建');
        }
        return this.mutate(state => {
            const account = state.accounts.find(entry => entry.id === accountId);
            if (account === undefined)
                throw new StudioAccountError('not-found', '账户不存在');
            const current = state.tools[accountId] ?? [];
            const index = current.findIndex(tool => tool.id === parsed.value.id);
            if (index < 0 && current.length >= 40) {
                throw new StudioAccountError('conflict', '当前账户的自定义工具已达到上限');
            }
            const tools = index < 0
                ? [...current, parsed.value]
                : current.map((tool, position) => position === index ? parsed.value : tool);
            return {
                next: { ...state, tools: { ...state.tools, [accountId]: tools } },
                result: parsed.value,
            };
        });
    }
    async deleteTool(accountId, toolId) {
        await this.ready();
        if (!/^[A-Za-z0-9_-]{1,64}$/.test(toolId)) {
            throw new StudioAccountError('invalid-input', '工具 ID 无效');
        }
        return this.mutate(state => {
            const current = state.tools[accountId] ?? [];
            const nextTools = current.filter(tool => tool.id !== toolId);
            if (nextTools.length === current.length) {
                return { next: state, result: false };
            }
            return {
                next: { ...state, tools: { ...state.tools, [accountId]: nextTools } },
                result: true,
            };
        });
    }
    async migrateLegacyTools(rawTools) {
        await this.ready();
        const state = this.requireState();
        if (state.legacyToolsMigrated && state.ownershipVersion >= 1)
            return 0;
        const tools = [];
        for (const raw of rawTools) {
            const parsed = normalizeCustomTool(raw);
            if (parsed.ok)
                tools.push(parsed.value);
            else
                this.log?.(new StudioAccountError('invalid-input', '忽略无法解析的历史工具', parsed.errors));
        }
        return this.mutate(current => {
            const currentTools = current.tools[DEMO_ACCOUNT_ID] ?? [];
            const ids = new Set(currentTools.map(tool => tool.id));
            const fresh = tools
                .filter(tool => !ids.has(tool.id))
                .slice(0, Math.max(0, 40 - currentTools.length));
            return {
                next: {
                    ...current,
                    legacyToolsMigrated: true,
                    ownershipVersion: 1,
                    tools: {
                        ...current.tools,
                        [DEMO_ACCOUNT_ID]: [...currentTools, ...fresh],
                    },
                },
                result: fresh.length,
            };
        });
    }
    async accountIdForToken(token) {
        await this.ready();
        if (token === undefined || token === '')
            return undefined;
        return this.verifyToken(token);
    }
    async load() {
        await mkdir(this.dir, { recursive: true, mode: 0o700 });
        const now = this.clock().toISOString();
        let state;
        let changed = false;
        try {
            const raw = await readFile(this.file, 'utf8');
            if (Buffer.byteLength(raw) > MAX_ACCOUNT_FILE_BYTES) {
                throw new StudioAccountError('invalid-file', '账户文件超过大小上限');
            }
            state = parseState(raw);
        }
        catch (error) {
            if (error.code !== 'ENOENT')
                throw error;
            state = await this.createInitialState(now);
            changed = true;
        }
        changed = await this.ensureBuiltins(state, now) || changed;
        changed = this.ensureKSeed(state, now) || changed;
        changed = this.ensureToolOwnership(state) || changed;
        if (changed)
            await this.writeState(state);
        this.state = state;
        this.loaded = true;
    }
    async createInitialState(now) {
        const guest = this.guestAccount(now);
        const demo = await this.buildStoredAccount(DEMO_ACCOUNT_ID, DEMO_ACCOUNT_NAME, DEMO_ACCOUNT_PASSWORD, now, true);
        return {
            formatVersion: ACCOUNT_FORMAT_VERSION,
            updatedAt: now,
            sessionSecret: randomBytes(32).toString('hex'),
            legacyToolsMigrated: false,
            ownershipVersion: 1,
            seedVersion: TRADE_TOOL_SEED_VERSION,
            accounts: [guest, demo],
            tools: {
                [GUEST_ACCOUNT_ID]: [],
                [DEMO_ACCOUNT_ID]: createTradeAccountTools(now),
            },
        };
    }
    guestAccount(now) {
        return {
            id: GUEST_ACCOUNT_ID,
            name: '游客',
            nameKey: nameKeyOf('游客'),
            salt: null,
            hash: null,
            passwordVersion: 0,
            builtin: true,
            createdAt: now,
            updatedAt: now,
        };
    }
    async ensureBuiltins(state, now) {
        let changed = false;
        if (!state.accounts.some(account => account.id === GUEST_ACCOUNT_ID)) {
            state.accounts.unshift(this.guestAccount(now));
            state.tools[GUEST_ACCOUNT_ID] = [];
            changed = true;
        }
        if (!state.accounts.some(account => account.id === DEMO_ACCOUNT_ID)) {
            state.accounts.push(await this.buildStoredAccount(DEMO_ACCOUNT_ID, DEMO_ACCOUNT_NAME, DEMO_ACCOUNT_PASSWORD, now, true));
            state.seedVersion = 0;
            changed = true;
        }
        for (const account of state.accounts) {
            if (state.tools[account.id] === undefined) {
                state.tools[account.id] = [];
                changed = true;
            }
        }
        return changed;
    }
    ensureKSeed(state, now) {
        if (state.seedVersion >= TRADE_TOOL_SEED_VERSION)
            return false;
        const demo = state.accounts.find(account => account.id === DEMO_ACCOUNT_ID);
        if (demo === undefined)
            return false;
        const kept = (state.tools[DEMO_ACCOUNT_ID] ?? []).filter(tool => !(tool.builtin === true && tool.version === 1 && OBSOLETE_TRADE_TOOL_IDS.has(tool.id)));
        const ids = new Set(kept.map(tool => tool.id));
        const fresh = createTradeAccountTools(now).filter(tool => !ids.has(tool.id));
        state.tools[DEMO_ACCOUNT_ID] = [...kept, ...fresh].slice(0, 40);
        state.seedVersion = TRADE_TOOL_SEED_VERSION;
        return true;
    }
    ensureToolOwnership(state) {
        if (state.ownershipVersion >= 1)
            return false;
        const guestTools = state.tools[GUEST_ACCOUNT_ID] ?? [];
        const demoTools = state.tools[DEMO_ACCOUNT_ID] ?? [];
        const demoIds = new Set(demoTools.map(tool => tool.id));
        const moved = guestTools.filter(tool => !demoIds.has(tool.id));
        state.tools[DEMO_ACCOUNT_ID] = [...demoTools, ...moved].slice(0, 40);
        state.tools[GUEST_ACCOUNT_ID] = [];
        state.ownershipVersion = 1;
        return true;
    }
    async buildStoredAccount(id, name, password, now, builtin) {
        const salt = randomBytes(16).toString('hex');
        return {
            id,
            name,
            nameKey: nameKeyOf(name),
            salt,
            hash: await derivePassword(password, salt),
            passwordVersion: 1,
            builtin,
            createdAt: now,
            updatedAt: now,
        };
    }
    issueToken(account) {
        const state = this.requireState();
        const payload = tokenPayload(account, this.clock().getTime() + STUDIO_ACCOUNT_SESSION_TTL_MS);
        const signature = createHmac('sha256', Buffer.from(state.sessionSecret, 'hex'))
            .update(payload)
            .digest('base64url');
        return `${payload}.${signature}`;
    }
    verifyToken(token) {
        const state = this.requireState();
        const separator = token.lastIndexOf('.');
        if (separator <= 0 || separator === token.length - 1)
            return undefined;
        const payload = token.slice(0, separator);
        const signature = token.slice(separator + 1);
        const expected = createHmac('sha256', Buffer.from(state.sessionSecret, 'hex'))
            .update(payload)
            .digest('base64url');
        const left = Buffer.from(signature);
        const right = Buffer.from(expected);
        if (left.length !== right.length || !timingSafeEqual(left, right))
            return undefined;
        let data;
        try {
            data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        }
        catch {
            return undefined;
        }
        if (!isRecord(data) || data.v !== 1 || typeof data.a !== 'string'
            || typeof data.e !== 'number' || typeof data.pv !== 'number') {
            return undefined;
        }
        if (data.e <= this.clock().getTime())
            return undefined;
        const account = state.accounts.find(entry => entry.id === data.a);
        if (account === undefined || account.passwordVersion !== data.pv)
            return undefined;
        return account.id;
    }
    sessionFor(account) {
        const state = this.requireState();
        return {
            account: this.summary(account),
            accounts: this.accountOrder(state.accounts).map(entry => this.summary(entry)),
            tools: [...(state.tools[account.id] ?? [])],
        };
    }
    accountOrder(accounts) {
        const priority = new Map([[GUEST_ACCOUNT_ID, 0], [DEMO_ACCOUNT_ID, 1]]);
        return [...accounts].sort((left, right) => {
            const byPriority = (priority.get(left.id) ?? 2) - (priority.get(right.id) ?? 2);
            return byPriority !== 0 ? byPriority : left.createdAt.localeCompare(right.createdAt);
        });
    }
    summary(account) {
        const state = this.requireState();
        return {
            id: account.id,
            name: account.name,
            guest: account.id === GUEST_ACCOUNT_ID,
            builtin: account.builtin,
            hasPassword: account.hash !== null,
            usesDefaultPassword: account.id === DEMO_ACCOUNT_ID && account.passwordVersion === 1,
            toolCount: (state.tools[account.id] ?? []).length,
            createdAt: account.createdAt,
            updatedAt: account.updatedAt,
        };
    }
    async mutate(change) {
        const run = this.queue.then(async () => {
            await this.ready();
            return withFileLock(this.file, async () => {
                const { next, result } = change(this.requireState());
                const persisted = { ...next, updatedAt: this.clock().toISOString() };
                await this.writeState(persisted);
                this.state = persisted;
                return result;
            }, { waitMs: LOCK_WAIT_MS });
        });
        this.queue = run.then(() => undefined, () => undefined);
        return run;
    }
    async writeState(state) {
        const text = `${JSON.stringify(state, undefined, 2)}\n`;
        if (Buffer.byteLength(text) > MAX_ACCOUNT_FILE_BYTES) {
            throw new StudioAccountError('store-full', '账户文件已达到大小上限');
        }
        await writeFileAtomic(this.file, text, {
            mode: 0o600,
            dirMode: 0o700,
        });
    }
    requireState() {
        if (this.state === undefined) {
            throw new StudioAccountError('invalid-file', '账户库尚未加载');
        }
        return this.state;
    }
}
