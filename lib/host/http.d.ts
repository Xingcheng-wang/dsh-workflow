import type { IncomingMessage, ServerResponse } from 'node:http';
export type WebPeer = {
    readonly principal: {
        readonly kind: string;
    };
};
export declare const ID_PATTERN: RegExp;
export type BodyResult = {
    ok: true;
    value: unknown;
} | {
    ok: false;
    status: number;
    code: string;
    close?: boolean;
};
export interface ErrorOptions {
    message?: string;
    details?: readonly string[];
    headers?: Record<string, string>;
}
export declare function isRecord(value: unknown): value is Record<string, unknown>;
export declare function sendJson(res: ServerResponse, status: number, body: unknown, headers?: Record<string, string>): void;
export declare function sendError(res: ServerResponse, status: number, code: string, options?: ErrorOptions): void;
export declare function methodNotAllowed(res: ServerResponse, allow: string): void;
export declare function readJson(req: IncomingMessage, limit: number): Promise<BodyResult>;
export declare function decodeId(raw: string): string | null;
