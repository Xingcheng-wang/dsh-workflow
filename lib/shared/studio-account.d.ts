import type { CustomToolDefinition } from './studio.js';
export declare const STUDIO_ACCOUNT_GUEST_ID = "guest";
export declare const STUDIO_ACCOUNT_DEMO_ID = "k";
export declare const STUDIO_ACCOUNT_MAX_NAME = 32;
export declare const STUDIO_ACCOUNT_MIN_PASSWORD = 1;
export declare const STUDIO_ACCOUNT_MAX_PASSWORD = 128;
export declare const STUDIO_ACCOUNT_MAX_ACCOUNTS = 50;
export interface StudioAccountSummary {
    readonly id: string;
    readonly name: string;
    readonly guest: boolean;
    readonly builtin: boolean;
    readonly hasPassword: boolean;
    readonly usesDefaultPassword: boolean;
    readonly toolCount: number;
    readonly createdAt: string;
    readonly updatedAt: string;
}
export interface StudioAccountSession {
    readonly account: StudioAccountSummary;
    readonly accounts: readonly StudioAccountSummary[];
    readonly tools: readonly CustomToolDefinition[];
}
export interface StudioAccountToolResponse {
    readonly tool: CustomToolDefinition;
}
