import { describe, expect, it } from 'vitest'
import {
  applyBaseline,
  applyEvent,
  initialProcessData,
  sortProcesses,
  upsertProcess,
} from '../src/client/data/reducer.js'
import type { ProcessRecord, RunSummary } from '../src/shared/types.js'

function record(
  id: string,
  updatedAt: string,
  overrides: Partial<ProcessRecord> = {},
): ProcessRecord {
  return {
    id,
    name: `流程 ${id}`,
    description: '',
    status: 'draft',
    pinned: false,
    pinnedAt: null,
    version: 1,
    publishedVersion: null,
    published: null,
    lane: { origin: '', destination: '', commodity: '' },
    nodes: [],
    edges: [],
    presets: { quote: false, contact: false, timeline: false, document: false },
    bindings: {},
    revision: 1,
    createdAt: updatedAt,
    updatedAt,
    ...overrides,
  }
}

function summary(
  id: string,
  processId: string,
  startedAt: string,
  overrides: Partial<RunSummary> = {},
): RunSummary {
  return {
    id,
    processId,
    processVersion: 1,
    mode: 'simulated',
    status: 'running',
    pauseRequested: false,
    startedAt,
    totalSteps: 2,
    succeededSteps: 0,
    currentStepId: 'n1',
    currentStepTitle: '步骤 n1',
    progress: 0,
    ...overrides,
  }
}

describe('process list reducer', () => {
  it('starts unhydrated and empty', () => {
    expect(initialProcessData).toEqual({
      processes: [],
      latestRuns: {},
      seq: 0,
      hydrated: false,
    })
  })

  it('hydrates from a baseline and sorts newest first', () => {
    const next = applyBaseline(initialProcessData, {
      seq: 4,
      processes: [
        record('a', '2026-12-01T00:00:00.000Z'),
        record('b', '2026-12-03T00:00:00.000Z'),
      ],
    })
    expect(next.hydrated).toBe(true)
    expect(next.seq).toBe(4)
    expect(next.processes.map(process => process.id)).toEqual(['b', 'a'])
  })

  it('appends created processes in updated order', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 1,
      processes: [record('a', '2026-12-01T00:00:00.000Z')],
    })
    const next = applyEvent(state, {
      seq: 2,
      type: 'created',
      process: record('b', '2026-12-02T00:00:00.000Z'),
    })
    expect(next.processes.map(process => process.id)).toEqual(['b', 'a'])
    expect(next.seq).toBe(2)
  })

  it('replaces and reorders an updated process', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 1,
      processes: [
        record('a', '2026-12-01T00:00:00.000Z'),
        record('b', '2026-12-02T00:00:00.000Z'),
      ],
    })
    const next = applyEvent(state, {
      seq: 2,
      type: 'updated',
      process: record('a', '2026-12-03T00:00:00.000Z', { revision: 2, name: '改名' }),
    })
    expect(next.processes.map(process => process.id)).toEqual(['a', 'b'])
    expect(next.processes[0]?.revision).toBe(2)
    expect(next.processes[0]?.name).toBe('改名')
  })

  it('removes a deleted process', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 1,
      processes: [
        record('a', '2026-12-01T00:00:00.000Z'),
        record('b', '2026-12-02T00:00:00.000Z'),
      ],
    })
    const next = applyEvent(state, { seq: 2, type: 'deleted', id: 'a' })
    expect(next.processes.map(process => process.id)).toEqual(['b'])
    expect(next.seq).toBe(2)
  })

  it('ignores stale events and events before the baseline', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 5,
      processes: [record('a', '2026-12-01T00:00:00.000Z')],
    })
    expect(applyEvent(state, {
      seq: 4,
      type: 'deleted',
      id: 'a',
    })).toBe(state)
    expect(applyEvent(initialProcessData, {
      seq: 6,
      type: 'deleted',
      id: 'a',
    })).toBe(initialProcessData)
  })

  it('sorts pinned processes ahead of newer unpinned ones', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 1,
      processes: [
        record('old-pin', '2026-11-01T00:00:00.000Z', {
          pinned: true,
          pinnedAt: '2026-11-01T00:00:00.000Z',
        }),
        record('new', '2026-12-01T00:00:00.000Z'),
      ],
    })
    expect(state.processes.map(process => process.id)).toEqual(['old-pin', 'new'])
  })

  it('orders the pinned group by pinnedAt descending', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 1,
      processes: [
        record('pin-old', '2026-12-02T00:00:00.000Z', {
          pinned: true,
          pinnedAt: '2026-12-02T00:00:00.000Z',
        }),
        record('pin-new', '2026-11-01T00:00:00.000Z', {
          pinned: true,
          pinnedAt: '2026-12-05T00:00:00.000Z',
        }),
      ],
    })
    expect(state.processes.map(process => process.id)).toEqual(['pin-new', 'pin-old'])
  })

  it('adopts a lower-sequence baseline after a Host restart', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 12,
      processes: [record('old', '2026-12-01T00:00:00.000Z')],
    })
    const restarted = applyBaseline(state, {
      seq: 0,
      processes: [record('fresh', '2026-12-06T00:00:00.000Z')],
    })
    expect(restarted.seq).toBe(0)
    expect(restarted.processes.map(process => process.id)).toEqual(['fresh'])
  })

  it('upserts a locally created process without advancing the sequence', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 2,
      processes: [record('a', '2026-12-01T00:00:00.000Z')],
    })
    const next = upsertProcess(state, record('b', '2026-12-04T00:00:00.000Z'))
    expect(next.processes.map(process => process.id)).toEqual(['b', 'a'])
    expect(next.seq).toBe(2)
    expect(next.latestRuns).toEqual({})
    expect(sortProcesses(next.processes).map(process => process.id)).toEqual(['b', 'a'])
  })

  it('seeds the latest run per process from a baseline', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 3,
      processes: [record('a', '2026-12-01T00:00:00.000Z')],
      runs: [
        summary('r1', 'a', '2026-12-06T00:00:00.000Z'),
        summary('r2', 'a', '2026-12-06T01:00:00.000Z'),
        summary('r3', 'b', '2026-12-06T02:00:00.000Z'),
      ],
    })
    expect(state.latestRuns.a?.id).toBe('r2')
    expect(state.latestRuns.b?.id).toBe('r3')
  })

  it('updates a latest run from an event without touching processes', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 3,
      processes: [record('a', '2026-12-01T00:00:00.000Z')],
    })
    const next = applyEvent(state, {
      seq: 4,
      type: 'run',
      run: summary('r1', 'a', '2026-12-06T00:00:00.000Z', {
        status: 'paused',
        pauseRequested: true,
      }),
    })
    expect(next.latestRuns.a).toMatchObject({ id: 'r1', status: 'paused' })
    expect(next.processes).toEqual(state.processes)
    expect(next.seq).toBe(4)
  })

  it('does not regress to an older run summary', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 3,
      processes: [],
      runs: [summary('new', 'a', '2026-12-06T02:00:00.000Z')],
    })
    const next = applyEvent(state, {
      seq: 4,
      type: 'run',
      run: summary('old', 'a', '2026-12-06T01:00:00.000Z'),
    })
    expect(next.latestRuns.a?.id).toBe('new')
    expect(next.seq).toBe(4)
  })

  it('replaces run discovery from a reconnect baseline', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 3,
      processes: [],
      runs: [summary('old', 'a', '2026-12-06T00:00:00.000Z')],
    })
    const next = applyBaseline(state, {
      seq: 0,
      processes: [],
      runs: [summary('new', 'a', '2026-12-06T01:00:00.000Z')],
    })
    expect(next.latestRuns.a?.id).toBe('new')
  })

  it('accepts a baseline without runs and ignores stale run events', () => {
    const state = applyBaseline(initialProcessData, {
      seq: 5,
      processes: [],
    })
    expect(state.latestRuns).toEqual({})
    expect(applyEvent(state, {
      seq: 4,
      type: 'run',
      run: summary('r1', 'a', '2026-12-06T00:00:00.000Z'),
    })).toBe(state)
  })
})
