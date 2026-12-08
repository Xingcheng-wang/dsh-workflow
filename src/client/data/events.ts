import { EVENTS_ROUTE, runEventsRoute } from '../../shared/routes'
import type {
  RunSummary,
  RunSummaryEvent,
  RunView,
} from '../../shared/types'
import type { ProcessBaseline, WorkbenchEvent } from './reducer'

export type ConnectionState = 'connecting' | 'online' | 'offline'

export interface ProcessEventHandlers {
  onBaseline(baseline: ProcessBaseline): void
  onEvent(event: WorkbenchEvent): void
  onState(state: ConnectionState): void
}

export interface RunEventHandlers {
  onBaseline(run: RunView): void
  onRun(run: RunView, ended: boolean): void
  onState(state: ConnectionState): void
}

function parse(payload: string): unknown {
  try {
    return JSON.parse(payload) as unknown
  } catch {
    return undefined
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isBaseline(value: unknown): value is ProcessBaseline {
  return isRecord(value)
    && Number.isInteger(value.seq)
    && Array.isArray(value.processes)
    && (value.runs === undefined || Array.isArray(value.runs))
}

function isRunSummary(value: unknown): value is RunSummary {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.processId === 'string'
    && typeof value.status === 'string'
    && typeof value.startedAt === 'string'
}

function isRunSummaryEvent(value: unknown): value is RunSummaryEvent {
  return isRecord(value)
    && Number.isInteger(value.seq)
    && value.type === 'run'
    && isRunSummary(value.run)
}

function isEvent(value: unknown): value is WorkbenchEvent {
  if (!isRecord(value) || !Number.isInteger(value.seq)) return false
  if (value.type === 'run') return isRunSummaryEvent(value)
  if (value.type === 'deleted') return typeof value.id === 'string'
  if (value.type === 'created' || value.type === 'updated') {
    return isRecord(value.process) && typeof value.process.id === 'string'
  }
  return false
}

function isRunView(value: unknown): value is RunView {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.status === 'string'
    && Array.isArray(value.steps)
}

function readRun(value: unknown): RunView | undefined {
  if (!isRecord(value) || !Number.isInteger(value.seq)) return undefined
  return isRunView(value.run) ? value.run : undefined
}

/**
 * Subscribe to the Host workbench stream. EventSource reconnects by itself;
 * every reconnect starts with a fresh baseline that replaces local discovery.
 */
export function subscribeProcessEvents(handlers: ProcessEventHandlers): () => void {
  handlers.onState('connecting')
  const source = new EventSource(EVENTS_ROUTE, { withCredentials: true })

  const onBaseline = (event: Event): void => {
    const message = event as MessageEvent<string>
    const value = parse(message.data)
    if (isBaseline(value)) handlers.onBaseline(value)
  }
  const onEvent = (event: Event): void => {
    const message = event as MessageEvent<string>
    const value = parse(message.data)
    if (isEvent(value)) handlers.onEvent(value)
  }

  source.addEventListener('baseline', onBaseline)
  source.addEventListener('process', onEvent)
  source.addEventListener('run', onEvent)
  source.addEventListener('open', () => handlers.onState('online'))
  source.addEventListener('error', () => handlers.onState('offline'))

  return () => source.close()
}

export function subscribeRunEvents(
  runId: string,
  handlers: RunEventHandlers,
): () => void {
  handlers.onState('connecting')
  const source = new EventSource(runEventsRoute(runId), { withCredentials: true })

  const onBaseline = (event: Event): void => {
    const value = parse((event as MessageEvent<string>).data)
    const run = readRun(value)
    if (run !== undefined) handlers.onBaseline(run)
  }
  const onRun = (event: Event): void => {
    const value = parse((event as MessageEvent<string>).data)
    const run = readRun(value)
    if (run !== undefined) handlers.onRun(run, false)
  }
  const onEnded = (event: Event): void => {
    const value = parse((event as MessageEvent<string>).data)
    const run = readRun(value)
    if (run !== undefined) handlers.onRun(run, true)
  }

  source.addEventListener('baseline', onBaseline)
  source.addEventListener('run', onRun)
  source.addEventListener('ended', onEnded)
  source.addEventListener('open', () => handlers.onState('online'))
  source.addEventListener('error', () => handlers.onState('offline'))

  return () => source.close()
}
