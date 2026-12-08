import type { CustomToolDefinition } from '../../shared/studio.js';
import { type StudioAccountSession } from '../../shared/studio-account.js';
export declare const STUDIO_ACCOUNT_COOKIE = "tf_account_session";
export declare const STUDIO_ACCOUNT_SESSION_TTL_MS: number;
export type StudioAccountErrorCode = 'invalid-file' | 'invalid-input' | 'unauthorized' | 'forbidden' | 'conflict' | 'not-found' | 'store-full';
export declare class StudioAccountError extends Error {
    readonly code: StudioAccountErrorCode;
    readonly details?: readonly string[] | undefined;
    constructor(code: StudioAccountErrorCode, message: string, details?: readonly string[] | undefined);
}
interface StudioAccountStoreOptions {
    dir: string;
    now?: () => Date;
    idFactory?: () => string;
    log?: (error: unknown) => void;
}
export interface AccountLoginResult {
    readonly accountId: string;
    readonly token?: string;
}
export declare class StudioAccountStore {
    private readonly dir;
    private readonly file;
    private readonly clock;
    private readonly idFactory;
    private readonly log?;
    private state;
    private loaded;
    private readyPromise;
    private queue;
    constructor(options: StudioAccountStoreOptions);
    ready(): Promise<void>;
    getSession(accountId: string): Promise<StudioAccountSession>;
    login(name: unknown, password: unknown): Promise<AccountLoginResult>;
    register(name: unknown, password: unknown): Promise<AccountLoginResult>;
    changePassword(accountId: string, currentPassword: unknown, newPassword: unknown): Promise<string>;
    verifyPassword(accountId: string, password: unknown): Promise<void>;
    deleteAccount(accountId: string, password: unknown): Promise<void>;
    saveTool(accountId: string, rawTool: unknown): Promise<CustomToolDefinition>;
    deleteTool(accountId: string, toolId: string): Promise<boolean>;
    migrateLegacyTools(rawTools: readonly unknown[]): Promise<number>;
    accountIdForToken(token: string | undefined): Promise<string | undefined>;
    private load;
    private createInitialState;
    private guestAccount;
    private ensureBuiltins;
    private ensureKSeed;
    private ensureToolOwnership;
    private buildStoredAccount;
    private issueToken;
    private verifyToken;
    private sessionFor;
    private accountOrder;
    private summary;
    private mutate;
    private writeState;
    private requireState;
}
export {};
