import type { PresetId, RunRecord, StepRun } from '../../shared/types.js';
export declare function samplePresetPayload(presetId: PresetId, context: {
    run: RunRecord;
    step: StepRun;
    now: Date;
}): Record<string, unknown>;
