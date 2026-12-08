import {
  emptyPresetMap,
  effectivePresetMap,
  presetMapFrom,
} from './presets.js'
import {
  validateGraph,
  validateJsonObject,
  type Validation,
} from './process.js'
import type {
  CollectedRecord,
  ProcessEdge,
  PublishedSnapshot,
  RecordFile,
  RunRecord,
  RunStatus,
  RunSummary,
  RunView,
  StepLogEntry,
  StepNode,
  StepStatus,
} from './types.js'

export const RUN_FORMAT_VERSION = 1 as const
export const MAX_STEP_INPUT_BYTES = 16 * 1024
export const MAX_STEP_INPUT_DEPTH = 8
export const MAX_STEP_OUTPUT_BYTES = 16 * 1024
export const MAX_STEP_LOGS = 100
export const MAX_LOG_TEXT = 500
export const MAX_TOTAL_LOGS = 500
export const MAX_RECORDS_PER_RUN = 100
export const MAX_RECORD_BYTES = 16 * 1024
export const MAX_RUN_FILE_BYTES = 2 * 1024 * 1024
export const MAX_RUNS_PER_PROCESS = 20

export const RUN_STATUSES = [
  'queued',
  'running',
  'paused',
  'interrupted',
  'completed',
  'failed',
  'cancelled',
] as const

export const STEP_STATUSES = [
  'pending',
  'running',
  'awaiting-input',
  'succeeded',
  'failed',
  'skipped',
] as const

export function isRunStatus(value: unknown): value is RunStatus {
  return typeof value === 'string'
    && (RUN_STATUSES as readonly string[]).includes(value)
}

export function isStepStatus(value: unknown): value is StepStatus {
  return typeof value === 'string'
    && (STEP_STATUSES as readonly string[]).includes(value)
}

export function isTerminalRunStatus(status: RunStatus): boolean {
  return status === 'completed' || status === 'failed' || status === 'cancelled'
}

/** Active includes interrupted: it must be resumed or cancelled before a new run. */
export function isActiveRunStatus(status: RunStatus): boolean {
  return !isTerminalRunStatus(status)
}

/**
 * Kahn topological order with definition order as the tie-breaker. All roots
 * run; a cycle is rejected with the blocked node titles.
 */
export function orderStepIds(
  nodes: readonly StepNode[],
  edges: readonly ProcessEdge[],
): Validation<string[]> {
  const position = new Map(nodes.map((node, index) => [node.id, index]))
  const indegree = new Map(nodes.map(node => [node.id, 0]))
  const children = new Map(nodes.map(node => [node.id, [] as string[]]))

  for (const edge of edges) {
    if (!position.has(edge.from) || !position.has(edge.to)) continue
    children.get(edge.from)!.push(edge.to)
    indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1)
  }

  const ready = nodes
    .filter(node => indegree.get(node.id) === 0)
    .map(node => node.id)
  const order: string[] = []

  while (ready.length > 0) {
    ready.sort((a, b) => (position.get(a) ?? 0) - (position.get(b) ?? 0))
    const id = ready.shift()!
    order.push(id)
    for (const child of children.get(id) ?? []) {
      const remaining = (indegree.get(child) ?? 0) - 1
      indegree.set(child, remaining)
      if (remaining === 0) ready.push(child)
    }
  }

  if (order.length !== nodes.length) {
    const blocked = nodes
      .filter(node => !order.includes(node.id))
      .map(node => node.title.trim() || node.id)
    return {
      ok: false,
      errors: [`流程包含循环依赖，无法运行：${blocked.join('、')}`],
    }
  }

  return { ok: true, value: order }
}

export function processGraph(
  value: PublishedSnapshot,
): Validation<{ nodes: StepNode[]; edges: ProcessEdge[] }> {
  return validateGraph(value.nodes, value.edges, { requireNodes: true })
}

export function validateStepInput(
  value: unknown,
): Validation<Record<string, unknown>> {
  return validateJsonObject(value, {
    label: '人工输入',
    maxDepth: MAX_STEP_INPUT_DEPTH,
    maxBytes: MAX_STEP_INPUT_BYTES,
  })
}

export function validateStepOutput(
  value: unknown,
): Validation<Record<string, unknown>> {
  return validateJsonObject(value, {
    label: '步骤输出',
    maxDepth: MAX_STEP_INPUT_DEPTH,
    maxBytes: MAX_STEP_OUTPUT_BYTES,
  })
}

export function createRunRecord(input: {
  id: string
  processId: string
  processVersion: number
  snapshot: PublishedSnapshot
  now: string
  presets?: unknown
}): RunRecord {
  const graph = processGraph(input.snapshot)
  if (!graph.ok) throw new Error(graph.errors.join('；'))
  const order = orderStepIds(graph.value.nodes, graph.value.edges)
  if (!order.ok) throw new Error(order.errors.join('；'))

  const nodes = new Map(graph.value.nodes.map(node => [node.id, node]))
  const processPresets = presetMapFrom(input.presets ?? emptyPresetMap())
  return {
    id: input.id,
    processId: input.processId,
    processVersion: input.processVersion,
    mode: 'simulated',
    status: 'queued',
    pauseRequested: false,
    definition: structuredClone(input.snapshot),
    steps: order.value.map(stepId => {
      const node = nodes.get(stepId)!
      return {
        stepId,
        title: node.title.trim() || '未命名步骤',
        kind: node.kind,
        attempt: 0,
        status: 'pending',
        logs: [],
      }
    }),
    records: [],
    presetPlan: {
      process: processPresets,
      steps: Object.fromEntries(order.value.map(stepId => [
        stepId,
        effectivePresetMap(processPresets, nodes.get(stepId)?.presets),
      ])),
    },
    startedAt: input.now,
    revision: 1,
  }
}

export function stepStatusMap(run: RunRecord): Record<string, StepStatus> {
  return Object.fromEntries(run.steps.map(step => [step.stepId, step.status]))
}

export function buildRunView(run: RunRecord): RunView {
  return structuredClone({ ...run, stepStatus: stepStatusMap(run) })
}

export function summarizeRun(run: RunRecord): RunSummary {
  const totalSteps = run.steps.length
  const succeededSteps = run.steps.filter(step => step.status === 'succeeded').length
  const current = run.steps.find(
    step => step.status === 'running' || step.status === 'awaiting-input',
  ) ?? run.steps.find(step => step.status === 'pending') ?? null
  const completedPercent = totalSteps === 0 ? 0 : (succeededSteps / totalSteps) * 100
  const currentPercent = current?.status === 'running'
    ? (current.progress?.percent ?? 0) / Math.max(totalSteps, 1)
    : 0

  return {
    id: run.id,
    processId: run.processId,
    processVersion: run.processVersion,
    mode: run.mode,
    status: run.status,
    pauseRequested: run.pauseRequested,
    startedAt: run.startedAt,
    ...(run.endedAt === undefined ? {} : { endedAt: run.endedAt }),
    totalSteps,
    succeededSteps,
    currentStepId: current?.stepId ?? null,
    currentStepTitle: current?.title ?? null,
    progress: Math.min(100, Math.round(completedPercent + currentPercent)),
    ...(run.error === undefined ? {} : { error: run.error }),
  }
}

export function makeLog(
  text: string,
  at: string,
  level: StepLogEntry['level'] = 'info',
): StepLogEntry {
  return {
    at,
    level,
    text: text.length > MAX_LOG_TEXT ? `${text.slice(0, MAX_LOG_TEXT)}…` : text,
  }
}

export function makeRecord(input: {
  id: string
  runId: string
  stepId: string
  schemaId: string
  payload: Record<string, unknown>
  files?: readonly RecordFile[]
  createdAt: string
}): CollectedRecord {
  return {
    id: input.id,
    runId: input.runId,
    stepId: input.stepId,
    schemaId: input.schemaId,
    payload: structuredClone(input.payload),
    files: structuredClone(input.files ?? []),
    createdAt: input.createdAt,
  }
}
