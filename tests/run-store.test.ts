import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { RunStore } from '../src/host/runs/store.js'
import { createRunRecord } from '../src/shared/run.js'
import type {
  ProcessEdge,
  PublishedSnapshot,
  RunRecord,
  StepLogEntry,
  StepNode,
} from '../src/shared/types.js'

let dir: string
let ticks: number
let errors: unknown[]

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-runs-'))
  ticks = 0
  errors = []
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

function node(id: string): StepNode {
  return {
    id,
    kind: 'human',
    title: `步骤 ${id}`,
    description: '',
    requirement: '',
    bindingId: null,
    config: {},
    presets: {},
    position: { x: 0, y: 0 },
  }
}

function edge(id: string, from: string, to: string): ProcessEdge {
  return { id, from, to }
}

function snapshot(nodes: StepNode[], edges: ProcessEdge[]): PublishedSnapshot {
  return {
    version: 1,
    publishedAt: '2026-12-06T00:00:00.000Z',
    name: '运行测试',
    description: '',
    lane: { origin: '深圳', destination: '釜山', commodity: '家具' },
    nodes,
    edges,
    bindings: {},
  }
}

function makeRun(id: string, overrides: Partial<RunRecord> = {}): RunRecord {
  return {
    ...createRunRecord({
      id,
      processId: 'p-1',
      processVersion: 1,
      snapshot: snapshot([node('a'), node('b')], [edge('e1', 'a', 'b')]),
      now: '2026-12-06T00:00:00.000Z',
    }),
    ...overrides,
  }
}

function makeStore(overrides: Partial<ConstructorParameters<typeof RunStore>[0]> = {}): RunStore {
  return new RunStore({
    dir,
    now: () => new Date(1_700_000_000_000 + (++ticks) * 1000),
    log: error => errors.push(error),
    ...overrides,
  })
}

function withStatus(run: RunRecord, status: RunRecord['status']): RunRecord {
  return { ...run, status }
}

function withFirstStep(
  run: RunRecord,
  change: (step: RunRecord['steps'][number]) => RunRecord['steps'][number],
): RunRecord {
  return { ...run, steps: run.steps.map((step, index) => index === 0 ? change(step) : step) }
}

function logs(count: number): StepLogEntry[] {
  return Array.from({ length: count }, (_, index) => ({
    at: '2026-12-06T00:00:00.000Z',
    level: 'info' as const,
    text: `${index}-${'x'.repeat(400)}`,
  }))
}

describe('RunStore', () => {
  it('persists and reloads a run', async () => {
    const store = makeStore()
    await store.ready()
    const written = await store.create(makeRun('r1'))

    const raw = JSON.parse(await readFile(join(dir, 'r1.json'), 'utf8')) as {
      formatVersion: number
      run: RunRecord
    }
    expect(raw.formatVersion).toBe(1)
    expect(raw.run.id).toBe('r1')
    expect(written.revision).toBe(1)

    const reopened = makeStore()
    await reopened.ready()
    expect(reopened.get('r1')).toMatchObject({
      id: 'r1',
      status: 'interrupted',
      error: { code: 'host-restart' },
    })
  })

  it('updates through the file and emits one change', async () => {
    const store = makeStore()
    await store.ready()
    await store.create(makeRun('r1'))
    const events: string[] = []
    store.subscribe('r1', event => events.push(event.event))

    const updated = await store.update('r1', run => withStatus(run, 'running'))
    expect(updated.revision).toBe(2)
    expect(events).toEqual(['run'])

    const completed = await store.update('r1', run => withStatus(run, 'completed'))
    expect(completed.revision).toBe(3)
    expect(events).toEqual(['run', 'run', 'ended'])
  })

  it('rewinds in-flight runs on load and persists the repair', async () => {
    const store = makeStore()
    await store.ready()
    const running = withFirstStep(
      withStatus(makeRun('r1'), 'running'),
      step => ({ ...step, status: 'running', startedAt: '2026-12-06T00:01:00.000Z' }),
    )
    await store.create(running)

    const reopened = makeStore()
    await reopened.ready()
    const recovered = reopened.get('r1')
    expect(recovered).toMatchObject({
      status: 'interrupted',
      pauseRequested: false,
      error: { code: 'host-restart' },
    })
    expect(recovered?.steps[0]?.status).toBe('pending')
    expect(recovered?.steps[0]?.logs.at(-1)?.level).toBe('warn')

    const raw = JSON.parse(await readFile(join(dir, 'r1.json'), 'utf8')) as {
      run: RunRecord
    }
    expect(raw.run.status).toBe('interrupted')
  })

  it('normalizes a Phase 3 run without a preset plan', async () => {
    const legacy = makeRun('r1') as unknown as Record<string, unknown>
    delete legacy.presetPlan
    await writeFile(join(dir, 'r1.json'), `${JSON.stringify({
      formatVersion: 1,
      run: legacy,
    }, null, 2)}\n`, 'utf8')

    const store = makeStore()
    await store.ready()
    expect(store.get('r1')?.presetPlan).toEqual({
      process: { quote: false, contact: false, timeline: false, document: false },
      steps: {
        a: { quote: false, contact: false, timeline: false, document: false },
        b: { quote: false, contact: false, timeline: false, document: false },
      },
    })
  })

  it('does not allow an update to retarget the preset plan', async () => {
    const store = makeStore()
    await store.ready()
    const created = await store.create(makeRun('r1'))
    const updated = await store.update('r1', run => ({
      ...run,
      presetPlan: {
        process: { quote: true, contact: true, timeline: true, document: true },
        steps: run.presetPlan.steps,
      },
    }))
    expect(updated.presetPlan).toEqual(created.presetPlan)
  })

  it('skips an invalid run file but loads valid siblings', async () => {
    const store = makeStore()
    await store.ready()
    await store.create(makeRun('r1'))
    await writeFile(join(dir, 'broken.json'), '{not json', 'utf8')

    const reopened = makeStore()
    await reopened.ready()
    expect(reopened.get('r1')).toBeDefined()
    expect(errors.length).toBe(1)
  })

  it('keeps the newest terminal runs per process', async () => {
    const store = makeStore({ retention: 2 })
    await store.ready()

    for (const id of ['r1', 'r2', 'r3']) {
      const run = makeRun(id, {
        startedAt: `2026-12-06T00:0${id.slice(-1)}:00.000Z`,
      })
      await store.create(run)
      await store.update(id, current => withStatus(current, 'completed'))
    }

    const summaries = store.listByProcess('p-1')
    expect(summaries.map(run => run.id)).toEqual(['r3', 'r2'])
  })

  it('treats running, paused, and interrupted as active', async () => {
    const store = makeStore()
    await store.ready()
    await store.create(makeRun('r1'))

    const running = await store.update('r1', run => withStatus(run, 'running'))
    expect(store.activeForProcess('p-1')?.id).toBe(running.id)

    await store.update('r1', run => withStatus(run, 'paused'))
    expect(store.activeForProcess('p-1')?.id).toBe('r1')

    await store.update('r1', run => ({
      ...withStatus(run, 'interrupted'),
      error: { code: 'host-restart', message: '中断' },
    }))
    expect(store.activeForProcess('p-1')?.id).toBe('r1')

    await store.update('r1', run => withStatus(run, 'cancelled'))
    expect(store.activeForProcess('p-1')).toBeUndefined()
  })

  it('trims oversized logs before writing', async () => {
    const store = makeStore({ maxFileBytes: 30 * 1024 })
    await store.ready()
    const run = withFirstStep(makeRun('r1'), step => ({
      ...step,
      logs: logs(100),
    }))
    const written = await store.create(run)
    const raw = JSON.parse(await readFile(join(dir, 'r1.json'), 'utf8')) as {
      run: RunRecord
    }
    const total = raw.run.steps.reduce((sum, step) => sum + step.logs.length, 0)
    expect(total).toBeLessThan(100)
    expect(written.steps.some(step => step.logs.some(entry => entry.text.includes('已截断'))))
      .toBe(true)
  })
})
