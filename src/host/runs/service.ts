import { randomUUID } from 'node:crypto'
import {
  PRESET_IDS,
  presetMeta,
  presetRecordSchema,
  validatePresetPayload,
} from '../../shared/presets.js'
import {
  MAX_RECORDS_PER_RUN,
  buildRunView,
  createRunRecord,
  isActiveRunStatus,
  makeRecord,
  summarizeRun,
  validateStepInput,
} from '../../shared/run.js'
import type {
  PresetId,
  RecordFile,
  RunRecord,
  RunSummary,
  RunView,
} from '../../shared/types.js'
import type { ProcessStore } from '../store.js'
import { RunServiceError } from './errors.js'
import { Runner } from './runner.js'
import { RunStore, type RunStoreEvent } from './store.js'

const FILE_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function normalizeFiles(value: unknown): RecordFile[] {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > 10) {
    throw new RunServiceError('invalid-input', '附件不能超过 10 个')
  }
  return value.map(item => {
    if (!isRecord(item)
      || typeof item.id !== 'string'
      || !FILE_ID_PATTERN.test(item.id)
      || typeof item.name !== 'string'
      || item.name.trim().length < 1
      || item.name.length > 200
      || typeof item.mime !== 'string'
      || item.mime.length < 1
      || item.mime.length > 200
      || typeof item.size !== 'number'
      || !Number.isInteger(item.size)
      || item.size < 0) {
      throw new RunServiceError('invalid-input', '附件元数据无效')
    }
    return {
      id: item.id,
      name: item.name,
      mime: item.mime,
      size: item.size,
    }
  })
}

export interface RunServiceOptions {
  processes: ProcessStore
  runs: RunStore
  stepDelayMs?: number
  now?: () => Date
  idFactory?: () => string
  sleep?: (ms: number, signal: AbortSignal) => Promise<void>
  log?: (error: unknown) => void
}

/** Single façade used by the HTTP API and the Host lifecycle. */
export class RunService {
  private readonly processes: ProcessStore
  private readonly runs: RunStore
  private readonly runner: Runner
  private readonly clock: () => Date
  private readonly idFactory: () => string
  private startQueue: Promise<unknown> = Promise.resolve()

  constructor(options: RunServiceOptions) {
    this.processes = options.processes
    this.runs = options.runs
    this.clock = options.now ?? (() => new Date())
    this.idFactory = options.idFactory ?? (() => randomUUID())
    this.runner = new Runner({
      store: options.runs,
      stepDelayMs: options.stepDelayMs,
      now: this.clock,
      idFactory: this.idFactory,
      sleep: options.sleep,
      log: options.log,
    })
  }

  async ready(): Promise<void> {
    try {
      await this.runs.ready()
    } catch (error) {
      if (error instanceof RunServiceError) throw error
      throw new RunServiceError('unavailable', '运行记录存储暂时不可用')
    }
  }

  start(processId: string): Promise<RunRecord> {
    const task = this.startQueue.then(async () => {
      await this.ready()
      await this.processes.ready()
      const process = this.processes.get(processId)
      if (process === undefined) {
        throw new RunServiceError('not-found', '流程不存在')
      }
      if (process.published === null) {
        throw new RunServiceError('not-published', '这个流程还没有发布，请先发布再运行。')
      }
      if (this.runs.activeForProcess(processId) !== undefined) {
        throw new RunServiceError('active-run', '这个流程已有运行中的记录，请先继续或取消它。')
      }

      let record: RunRecord
      try {
        record = createRunRecord({
          id: this.idFactory(),
          processId,
          processVersion: process.published.version,
          snapshot: process.published,
          presets: process.presets,
          now: this.clock().toISOString(),
        })
      } catch (error) {
        const message = error instanceof Error ? error.message : '流程无法运行'
        throw new RunServiceError('invalid-graph', message, [message])
      }

      const created = await this.runs.create(record)
      return await this.runner.start(created.id)
    })
    this.startQueue = task.then(() => undefined, () => undefined)
    return task
  }

  list(processId: string): RunSummary[] {
    return this.runs.listByProcess(processId)
  }

  latestByProcess(): RunSummary[] {
    return this.runs.latestByProcess()
  }

  get(runId: string): RunRecord | undefined {
    return this.runs.get(runId)
  }

  view(runId: string): RunView | undefined {
    const run = this.runs.get(runId)
    return run === undefined ? undefined : buildRunView(run)
  }

  async pause(runId: string): Promise<RunRecord> {
    await this.ready()
    return this.runner.pause(runId)
  }

  async resume(runId: string): Promise<RunRecord> {
    await this.ready()
    return this.runner.resume(runId)
  }

  async cancel(runId: string): Promise<RunRecord> {
    await this.ready()
    return this.runner.cancel(runId)
  }

  async submitInput(
    runId: string,
    stepId: string,
    value: unknown,
  ): Promise<RunRecord> {
    const checked = validateStepInput(value)
    if (!checked.ok) {
      throw new RunServiceError('invalid-input', checked.errors.join('；'), checked.errors)
    }
    await this.ready()
    return this.runner.submitInput(runId, stepId, checked.value)
  }

  async addRecord(
    runId: string,
    stepId: string,
    presetId: PresetId,
    value: unknown,
    filesValue: unknown,
  ): Promise<RunRecord> {
    if (!PRESET_IDS.includes(presetId)) {
      throw new RunServiceError('invalid-input', '未知的信息收集预设')
    }
    const payload = validatePresetPayload(presetId, value)
    if (!payload.ok) {
      throw new RunServiceError('invalid-input', payload.errors.join('；'), payload.errors)
    }
    const files = normalizeFiles(filesValue)
    await this.ready()
    const run = this.runs.get(runId)
    if (run === undefined) throw new RunServiceError('not-found', `no run ${runId}`)
    if (!isActiveRunStatus(run.status)) {
      throw new RunServiceError('invalid-state', '运行已结束，记录为只读')
    }
    if (!run.steps.some(step => step.stepId === stepId)) {
      throw new RunServiceError('not-found', `no step ${stepId}`)
    }
    if (run.presetPlan.steps[stepId]?.[presetId] !== true) {
      throw new RunServiceError('preset-disabled', '这个步骤没有启用该信息收集项')
    }

    const now = this.clock().toISOString()
    const record = makeRecord({
      id: this.idFactory(),
      runId,
      stepId,
      schemaId: presetRecordSchema(presetId),
      payload: payload.value,
      files,
      createdAt: now,
    })
    return this.runs.update(runId, current => {
      if (!isActiveRunStatus(current.status)) {
        throw new RunServiceError('invalid-state', '运行已结束，记录为只读')
      }
      if (current.presetPlan.steps[stepId]?.[presetId] !== true) {
        throw new RunServiceError('preset-disabled', '这个步骤没有启用该信息收集项')
      }
      const steps = current.steps.map(step => step.stepId === stepId
        ? {
            ...step,
            logs: [
              ...step.logs.slice(-99),
              {
                at: now,
                level: 'info' as const,
                text: `已记录：${presetMeta(presetId).name}`,
              },
            ],
          }
        : step)
      return {
        ...current,
        records: [...current.records, record].slice(-MAX_RECORDS_PER_RUN),
        steps,
      }
    })
  }

  subscribeRun(
    runId: string,
    listener: (event: RunStoreEvent) => void,
  ): () => void {
    return this.runs.subscribe(runId, listener)
  }

  subscribeSummaries(
    listener: (run: RunRecord, ended: boolean) => void,
  ): () => void {
    return this.runs.subscribeAll(listener)
  }

  summarize(run: RunRecord): RunSummary {
    return summarizeRun(run)
  }

  async dispose(): Promise<void> {
    await this.runner.dispose()
  }
}
