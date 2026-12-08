import type { Validation } from './process.js';
import type { ProcessPresetMap, PresetId } from './types.js';
export declare const PRESET_IDS: readonly PresetId[];
export interface PresetMeta {
    readonly id: PresetId;
    readonly name: string;
    readonly short: string;
    readonly description: string;
}
export declare const PRESET_META: readonly PresetMeta[];
export declare const DOCUMENT_ITEMS: readonly [{
    readonly id: "invoice";
    readonly name: "商业发票";
}, {
    readonly id: "packing";
    readonly name: "装箱单";
}, {
    readonly id: "booking";
    readonly name: "订舱确认";
}, {
    readonly id: "customs";
    readonly name: "报关资料";
}];
export type DocumentItemId = (typeof DOCUMENT_ITEMS)[number]['id'];
export declare const MAX_PRESET_PAYLOAD_BYTES: number;
export declare const MAX_PRESET_NOTE = 1000;
export declare const MAX_DOCUMENT_ITEMS = 20;
export declare const MAX_ATTACHMENT_BYTES: number;
export declare const ATTACHMENT_MIME_TYPES: readonly ["application/pdf", "image/png", "image/jpeg", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "text/plain", "application/zip"];
export declare function attachmentMime(name: string, declared: string): string | undefined;
export type ContactStatus = 'new' | 'contacted' | 'quoted' | 'cooperating' | 'unsuitable';
export type TimelineStatus = 'asked' | 'quoted' | 'negotiating' | 'cooperating' | 'unsuitable';
export type QuoteCurrency = 'USD' | 'CNY';
export interface QuotePayload {
    readonly forwarder: string;
    readonly carrier: string;
    readonly price: number;
    readonly currency: QuoteCurrency;
    readonly route: string;
    readonly schedule: string;
    readonly transitDays: number;
    readonly destinationFee: number;
    readonly validUntil: string;
    readonly note: string;
}
export interface ContactPayload {
    readonly name: string;
    readonly company: string;
    readonly routes: string;
    readonly status: ContactStatus;
    readonly note: string;
}
export interface TimelinePayload {
    readonly status: TimelineStatus;
    readonly nextAction: string;
    readonly remindAt: string;
    readonly note: string;
}
export interface DocumentPayload {
    readonly items: ReadonlyArray<{
        readonly id: DocumentItemId;
        readonly checked: boolean;
    }>;
    readonly note: string;
}
export declare const CONTACT_STATUS_LABELS: Record<ContactStatus, string>;
export declare const TIMELINE_STATUS_LABELS: Record<TimelineStatus, string>;
export declare function emptyPresetMap(): ProcessPresetMap;
export declare function normalizePresetMap(value: unknown): Validation<ProcessPresetMap>;
/** Lenient loader for old process/run files: unknown or missing values mean off. */
export declare function presetMapFrom(value: unknown): ProcessPresetMap;
export declare function effectivePresetMap(processMap: ProcessPresetMap, stepPresets: Readonly<Record<string, boolean>> | undefined): ProcessPresetMap;
export declare function enabledPresetIds(map: ProcessPresetMap): PresetId[];
export declare function presetMeta(id: PresetId): PresetMeta;
export declare function presetRecordSchema(id: PresetId): string;
export declare function presetIdFromSchema(schemaId: string): PresetId | undefined;
export declare function validatePresetPayload(presetId: PresetId, value: unknown): Validation<Record<string, unknown>>;
