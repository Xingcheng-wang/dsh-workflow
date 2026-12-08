import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { RunService } from '../src/host/runs/service.js'
import { RunStore } from '../src/host/runs/store.js'
import { ProcessStore } from '../src/host/store.js'
import type {
  ProcessEdge,
  StepNode,
} from '../src/shared/types.js'

let dir: string
let ticks: number
let ids: number
let pids: number
let errors: unknown[]

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-runner-'))
  ticks = 0
  ids = 0
  pids = 0
  errors = []
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

function now(): Date {
  return new Date(1_700_000_000_000 + (++ticks) * 1000)
}

function node(
  id: string,
  kind: StepNode['kind'],
  config: Record<string, unknown> = {},
  presets: Record<string, boolean> = {},
): StepNode {
  return {
    id,
    kind,
    title: `步骤 ${id}`,
    description: '',
    requirement: '',
    bindingId: null,
    config,
    presets,
    position: { x: 0, y: 0 },
  }
}

function edge(id: string, from: string, to: string): ProcessEdge {
  return { id, from, to }
}

function chain(...kinds: StepNode['kind'][]): { nodes: StepNode[]; edges: ProcessEdge[] } {
  const nodes = kinds.map((kind, index) => node(`n${index + 1}`, kind))
  const edges = nodes.slice(0, -1).map((item, index) => edge(
    `e${index + 1}`,
    item.id,
    nodes[index + 1]!.id,
  ))
  return { nodes, edges }
}

function makeService(
  processes: ProcessStore,
  sleep?: (ms: number, signal: AbortSignal) => Promise<void>,
): RunService {
  const runs = new RunStore({
    dir: join(dir, 'runs'),
    now,
    log: error => errors.push(error),
  })
  return new RunService({
    processes,
    runs,
    stepDelayMs: 0,
    now,
    idFactory: () => `x-${++ids}`,
    sleep: sleep ?? (async () => {}),
    log: error => errors.push(error),
  })
}

function makeProcesses(): ProcessStore {
  return new ProcessStore({
    file: join(dir, 'workbench.json'),
    now,
    idFactory: () => `p-${++pids}`,
  })
}

async function setup(
  nodes: StepNode[],
  edges: ProcessEdge[],
  publish = true,
  presets?: {
    quote: boolean
    contact: boolean
    timeline: boolean
    document: boolean
  },
): Promise<{ processes: ProcessStore; service: RunService; processId: string }> {
  const processes = makeProcesses()
  const created = await processes.create({ name: '测试流程' })
  const updated = await processes.update(created.id, {
    revision: created.revision,
    nodes,
    edges,
  })
  if (publish) {
    await processes.publish(updated.id, updated.revision)
    if (presets !== undefined) await processes.setPresets(created.id, presets)
  }
  return { processes, service: makeService(processes), processId: created.id }
}

async function waitFor(predicate: () => boolean, timeoutMs = 2_000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (predicate()) return true
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  return predicate()
}

describe('RunService simulated execution', () => {
  it('runs human → agent → wait → auto to completion', async () => {
    const { nodes, edges } = chain('human', 'agent', 'wait', 'auto')
    const { service, processId } = await setup(nodes, edges)

    const started = await service.start(processId)
    expect(started.status).toBe('running')
    expect(started.steps.map(item => item.status)).toEqual([
      'pending', 'pending', 'pending', 'pending',
    ])

    expect(await waitFor(() => service.get(started.id)?.steps[0]?.status === 'awaiting-input'))
      .toBe(true)
    await service.submitInput(started.id, 'n1', { text: '已联系客户' })
    expect(await waitFor(() => service.get(started.id)?.steps[0]?.status === 'succeeded'))
      .toBe(true)

    expect(await waitFor(() => service.get(started.id)?.steps[2]?.status === 'awaiting-input'))
      .toBe(true)
    expect(service.get(started.id)?.steps[1]?.status).toBe('succeeded')
    await service.submitInput(started.id, 'n3', { note: '船已离港' })

    expect(await waitFor(() => service.get(started.id)?.status === 'completed')).toBe(true)
    const done = service.get(started.id)!
    expect(done.steps.map(item => item.status)).toEqual([
      'succeeded', 'succeeded', 'succeeded', 'succeeded',
    ])
    expect(done.records.map(record => record.schemaId)).toEqual([
      'human-input', 'wait-advance',
    ])
    expect(done.records[0]?.payload).toEqual({ text: '已联系客户' })
    expect(done.records[1]?.payload).toEqual({ note: '船已离港' })
    expect(done.steps[1]?.attempt).toBe(1)
  })

  it('rejects a process that was never published', async () => {
    const processes = makeProcesses()
    const created = await processes.create({ name: '未发布' })
    const service = makeService(processes)
    await expect(service.start(created.id)).rejects.toMatchObject({ code: 'not-published' })
    expect(service.list(created.id)).toEqual([])
  })

  it('rejects a cyclic published graph without creating a run', async () => {
    const { service, processId } = await setup(
      [node('a', 'agent'), node('b', 'agent')],
      [edge('e1', 'a', 'b'), edge('e2', 'b', 'a')],
    )
    await expect(service.start(processId)).rejects.toMatchObject({ code: 'invalid-graph' })
    expect(service.list(processId)).toEqual([])
  })

  it('allows only one active run per process', async () => {
    const { nodes, edges } = chain('human')
    const { service, processId } = await setup(nodes, edges)
    const first = await service.start(processId)
    await expect(service.start(processId)).rejects.toMatchObject({ code: 'active-run' })

    await service.cancel(first.id)
    const second = await service.start(processId)
    expect(second.id).not.toBe(first.id)
    await service.cancel(second.id)
  })

  it('fails fast and skips the remaining steps', async () => {
    const { service, processId } = await setup(
      [node('a', 'agent', { forceFail: true }), node('b', 'auto')],
      [edge('e1', 'a', 'b')],
    )
    const started = await service.start(processId)
    expect(await waitFor(() => service.get(started.id)?.status === 'failed')).toBe(true)
    const failed = service.get(started.id)!
    expect(failed.error?.code).toBe('simulated-failure')
    expect(failed.steps[0]?.status).toBe('failed')
    expect(failed.steps[1]?.status).toBe('skipped')
  })

  it('seeds enabled preset records once after a simulated step', async () => {
    const { service, processId } = await setup(
      [node('a', 'agent'), node('b', 'agent')],
      [edge('e1', 'a', 'b')],
      true,
      { quote: true, contact: false, timeline: true, document: true },
    )
    const started = await service.start(processId)
    expect(await waitFor(() => service.get(started.id)?.status === 'completed')).toBe(true)
    const run = service.get(started.id)!
    expect(run.records.map(record => record.schemaId).sort()).toEqual([
      'preset-document',
      'preset-quote',
      'preset-timeline',
    ])
    expect(run.records.every(record => record.stepId === 'a')).toBe(true)
    expect(run.records.filter(record => record.schemaId === 'preset-quote')).toHaveLength(1)
  })

  it('applies step preset overrides to seeding', async () => {
    const { service, processId } = await setup(
      [
        node('a', 'agent', {}, { quote: false }),
        node('b', 'agent'),
      ],
      [edge('e1', 'a', 'b')],
      true,
      { quote: true, contact: false, timeline: false, document: false },
    )
    const started = await service.start(processId)
    expect(await waitFor(() => service.get(started.id)?.status === 'completed')).toBe(true)
    const run = service.get(started.id)!
    expect(run.records).toHaveLength(1)
    expect(run.records[0]?.schemaId).toBe('preset-quote')
    expect(run.records[0]?.stepId).toBe('b')
  })

  it('accepts manual preset records only for enabled steps in an active run', async () => {
    const { service, processId } = await setup(
      [node('a', 'human')],
      [],
      true,
      { quote: true, contact: false, timeline: false, document: false },
    )
    const started = await service.start(processId)
    expect(await waitFor(() => service.get(started.id)?.steps[0]?.status === 'awaiting-input'))
      .toBe(true)

    await expect(service.addRecord(started.id, 'a', 'quote', { forwarder: 'A', price: 1 }, []))
      .resolves.toBeDefined()
    expect(service.get(started.id)?.records[0]).toMatchObject({
      schemaId: 'preset-quote',
      stepId: 'a',
      payload: { forwarder: 'A', price: 1 },
    })
    await expect(service.addRecord(started.id, 'a', 'contact', { name: 'B' }, []))
      .rejects.toMatchObject({ code: 'preset-disabled' })
    await expect(service.addRecord(started.id, 'a', 'quote', { forwarder: '' }, []))
      .rejects.toMatchObject({ code: 'invalid-input' })

    await service.cancel(started.id)
    await expect(service.addRecord(started.id, 'a', 'quote', { forwarder: 'A', price: 2 }, []))
      .rejects.toMatchObject({ code: 'invalid-state' })
  })

  it('runs disconnected roots in definition order', async () => {
    const { service, processId } = await setup(
      [node('a', 'agent'), node('b', 'agent')],
      [],
    )
    const started = await service.start(processId)
    expect(await waitFor(() => service.get(started.id)?.status === 'completed')).toBe(true)
    expect(service.get(started.id)?.steps.map(item => item.status)).toEqual([
      'succeeded', 'succeeded',
    ])
  })
})

describe('RunService controls', () => {
  it('pauses at a step boundary and resumes', async () => {
    let blocked = true
    let release: (() => void) | undefined
    const sleep = (_ms: number, signal: AbortSignal): Promise<void> => {
      if (!blocked) return Promise.resolve()
      return new Promise<void>((resolve, reject) => {
        const onAbort = (): void => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))
        signal.addEventListener('abort', onAbort, { once: true })
        release = () => {
          signal.removeEventListener('abort', onAbort)
          resolve()
        }
      })
    }
    const processes = makeProcesses()
    const created = await processes.create({ name: '暂停流程' })
    const updated = await processes.update(created.id, {
      revision: created.revision,
      nodes: [node('a', 'agent'), node('b', 'agent')],
      edges: [edge('e1', 'a', 'b')],
    })
    await processes.publish(updated.id, updated.revision)
    const service2 = makeService(processes, sleep)

    const started = await service2.start(created.id)
    expect(await waitFor(() => service2.get(started.id)?.steps[0]?.status === 'running')).toBe(true)
    expect(await waitFor(() => release !== undefined)).toBe(true)
    const paused = await service2.pause(started.id)
    expect(paused.status).toBe('running')
    expect(paused.pauseRequested).toBe(true)

    blocked = false
    release?.()
    expect(await waitFor(() => service2.get(started.id)?.status === 'paused')).toBe(true)
    expect(service2.get(started.id)?.steps[1]?.status).toBe('pending')

    await service2.resume(started.id)
    expect(await waitFor(() => service2.get(started.id)?.status === 'completed', 5_000)).toBe(true)
  }, 10_000)

  it('can pause while a human step is waiting and still accept input after resume', async () => {
    const { nodes, edges } = chain('human', 'auto')
    const { service, processId } = await setup(nodes, edges)
    const started = await service.start(processId)
    expect(await waitFor(() => service.get(started.id)?.steps[0]?.status === 'awaiting-input'))
      .toBe(true)

    const paused = await service.pause(started.id)
    expect(paused.status).toBe('paused')
    expect(paused.steps[0]?.status).toBe('awaiting-input')
    await expect(service.submitInput(started.id, 'n1', { text: 'x' }))
      .rejects.toMatchObject({ code: 'invalid-state' })

    const resumed = await service.resume(started.id)
    expect(resumed.status).toBe('running')
    expect(resumed.steps[0]?.status).toBe('awaiting-input')
    await service.submitInput(started.id, 'n1', { text: '恢复后输入' })
    expect(await waitFor(() => service.get(started.id)?.status === 'completed')).toBe(true)
  })

  it('cancels a run and rejects later input', async () => {
    const { nodes, edges } = chain('human', 'auto')
    const { service, processId } = await setup(nodes, edges)
    const started = await service.start(processId)
    expect(await waitFor(() => service.get(started.id)?.steps[0]?.status === 'awaiting-input'))
      .toBe(true)

    const cancelled = await service.cancel(started.id)
    expect(cancelled.status).toBe('cancelled')
    expect(cancelled.steps[0]?.status).toBe('skipped')
    expect(cancelled.steps[1]?.status).toBe('skipped')
    await expect(service.submitInput(started.id, 'n1', { text: '迟到' }))
      .rejects.toMatchObject({ code: 'invalid-state' })
    const again = await service.cancel(started.id)
    expect(again.status).toBe('cancelled')
  })

  it('recovers an interrupted run and resumes from the first unfinished step', async () => {
    const { nodes, edges } = chain('human', 'auto')
    const processes = makeProcesses()
    const created = await processes.create({ name: '重启流程' })
    const updated = await processes.update(created.id, {
      revision: created.revision,
      nodes,
      edges,
    })
    await processes.publish(updated.id, updated.revision)

    const first = makeService(processes)
    const started = await first.start(created.id)
    expect(await waitFor(() => first.get(started.id)?.steps[0]?.status === 'awaiting-input'))
      .toBe(true)
    await first.dispose()

    const second = makeService(processes)
    await second.ready()
    const recovered = second.get(started.id)!
    expect(recovered.status).toBe('interrupted')
    expect(recovered.error?.code).toBe('host-stop')
    expect(recovered.steps[0]?.status).toBe('pending')

    await second.resume(started.id)
    expect(await waitFor(() => second.get(started.id)?.steps[0]?.status === 'awaiting-input'))
      .toBe(true)
    expect(second.get(started.id)?.steps[0]?.attempt).toBe(2)
    await second.submitInput(started.id, 'n1', { text: '重启后继续' })
    expect(await waitFor(() => second.get(started.id)?.status === 'completed')).toBe(true)
  })

  it('marks a running run interrupted on dispose', async () => {
    let release: (() => void) | undefined
    const sleep = (_ms: number, signal: AbortSignal): Promise<void> =>
      new Promise<void>((resolve, reject) => {
        const onAbort = (): void => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))
        signal.addEventListener('abort', onAbort, { once: true })
        release = () => {
          signal.removeEventListener('abort', onAbort)
          resolve()
        }
      })
    const processes = makeProcesses()
    const created = await processes.create({ name: '关闭流程' })
    const updated = await processes.update(created.id, {
      revision: created.revision,
      nodes: [node('a', 'agent')],
      edges: [],
    })
    await processes.publish(updated.id, updated.revision)
    const service = makeService(processes, sleep)
    const started = await service.start(created.id)
    expect(await waitFor(() => release !== undefined)).toBe(true)
    await service.dispose()
    expect(service.get(started.id)?.status).toBe('interrupted')
  })
})
