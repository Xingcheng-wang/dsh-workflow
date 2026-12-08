import { compareProcesses } from '../../shared/order'
import type {
  ProcessEvent,
  ProcessRecord,
  RunSummary,
  RunSummaryEvent,
} from '../../shared/types'

export interface ProcessBaseline {
  readonly seq: number
  readonly processes: readonly ProcessRecord[]
  readonly runs?: readonly RunSummary[]
}

export interface ProcessDataState {
  readonly processes: readonly ProcessRecord[]
  readonly latestRuns: Readonly<Record<string, RunSummary>>
  readonly seq: number
  readonly hydrated: boolean
}

export type WorkbenchEvent = ProcessEvent | RunSummaryEvent

export const initialProcessData: ProcessDataState = {
  processes: [],
  latestRuns: {},
  seq: 0,
  hydrated: false,
}

function latestRunsFrom(
  runs: readonly RunSummary[],
): Record<string, RunSummary> {
  const latest: Record<string, RunSummary> = {}
  for (const run of runs) {
    const current = latest[run.processId]
    if (current === undefined || current.startedAt < run.startedAt) {
      latest[run.processId] = run
    }
  }
  return latest
}

export function sortProcesses(processes: readonly ProcessRecord[]): ProcessRecord[] {
  return [...processes].sort(compareProcesses)
}

export function applyBaseline(
  _state: ProcessDataState,
  baseline: ProcessBaseline,
): ProcessDataState {
  // The baseline is authoritative: a restarted Host begins again at seq 0.
  return {
    processes: sortProcesses(baseline.processes),
    latestRuns: latestRunsFrom(baseline.runs ?? []),
    seq: baseline.seq,
    hydrated: true,
  }
}

export function applyEvent(
  state: ProcessDataState,
  event: WorkbenchEvent,
): ProcessDataState {
  if (!state.hydrated || event.seq <= state.seq) return state

  if (event.type === 'run') {
    const current = state.latestRuns[event.run.processId]
    if (current !== undefined && current.startedAt > event.run.startedAt) {
      return { ...state, seq: event.seq }
    }
    return {
      ...state,
      latestRuns: {
        ...state.latestRuns,
        [event.run.processId]: event.run,
      },
      seq: event.seq,
    }
  }

  if (event.type === 'deleted') {
    return {
      ...state,
      processes: state.processes.filter(process => process.id !== event.id),
      seq: event.seq,
      hydrated: true,
    }
  }

  const exists = state.processes.some(process => process.id === event.process.id)
  const processes = exists
    ? state.processes.map(process => process.id === event.process.id ? event.process : process)
    : [...state.processes, event.process]
  return {
    ...state,
    processes: sortProcesses(processes),
    seq: event.seq,
    hydrated: true,
  }
}

/** Apply a POST response immediately; the matching SSE event follows later. */
export function upsertProcess(
  state: ProcessDataState,
  process: ProcessRecord,
): ProcessDataState {
  const processes = state.processes.filter(item => item.id !== process.id)
  return {
    ...state,
    processes: sortProcesses([...processes, process]),
  }
}
