import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { StudioDataStore } from '../src/host/studio/data.js'
import { StudioEngine } from '../src/host/studio/engine.js'
import { StudioStore } from '../src/host/studio/store.js'
import { createNode } from '../src/shared/studio-registry.js'
import type { StudioRun } from '../src/shared/studio.js'

const dirs: string[] = []
let ids = 0

async function setup(): Promise<{
  store: StudioStore
  engine: StudioEngine
  data: StudioDataStore
}> {
  const dir = await mkdtemp(join(tmpdir(), 'studio-subflow-'))
  dirs.push(dir)
  const store = new StudioStore({ dir, idFactory: () => `sub-${++ids}` })
  const data = new StudioDataStore({ dir: join(dir, 'data') })
  const engine = new StudioEngine({ store, data, agentDelayMs: 0 })
  await Promise.all([store.ready(), data.ready()])
  return { store, engine, data }
}

async function waitForRun(
  store: StudioStore,
  runId: string,
  status: StudioRun['status'],
  timeoutMs = 4_000,
): Promise<StudioRun> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const run = await store.getRun(runId)
    if (run?.status === status) return run
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  throw new Error(`timed out waiting for ${status}`)
}

async function waitForChildId(store: StudioStore, runId: string, nodeId: string): Promise<string> {
  const deadline = Date.now() + 4_000
  while (Date.now() < deadline) {
    const run = await store.getRun(runId)
    const output = run?.nodes[nodeId]?.output
    if (typeof output === 'object' && output !== null
      && typeof (output as { childRunId?: unknown }).childRunId === 'string') {
      return (output as { childRunId: string }).childRunId
    }
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  throw new Error('timed out waiting for child run id')
}

async function makeTarget(
  store: StudioStore,
  name: string,
  middle: 'set' | 'human' = 'set',
  setValue = '{{item}}',
): Promise<string> {
  const created = await store.createWorkflow({ name, accountId: 'k' })
  const source = createNode('source.manual', 'target-source', { x: 0, y: 0 })
  const body = middle === 'human'
    ? createNode('human.input', 'target-body', { x: 220, y: 0 }, {
        fields: {
          instructions: '填写任务',
          formFields: [{ key: 'task', label: '任务', type: 'text', required: true }],
        },
      })
    : createNode('action.set', 'target-body', { x: 220, y: 0 }, {
        fields: { name: 'lastItem', value: setValue },
      })
  const end = createNode('control.end', 'target-end', { x: 440, y: 0 })
  const updated = await store.updateWorkflow(created.id, {
    revision: created.revision,
    nodes: [source, body, end],
    edges: [
      { id: 'target-e1', from: source.id, to: body.id, fromPort: 'out' },
      { id: 'target-e2', from: body.id, to: end.id, fromPort: 'out' },
    ],
  })
  await store.publishWorkflow(updated.id, updated.revision)
  return updated.id
}

async function makeParent(
  store: StudioStore,
  name: string,
  controlType: 'control.subflow' | 'control.foreach',
  targetId: string,
  fields: Record<string, unknown> = {},
): Promise<string> {
  const created = await store.createWorkflow({ name, accountId: 'k' })
  const source = createNode('source.manual', 'parent-source', { x: 0, y: 0 })
  const call = createNode(controlType, 'parent-call', { x: 220, y: 0 }, {
    fields: { workflowId: targetId, ...fields },
  })
  const end = createNode('control.end', 'parent-end', { x: 440, y: 0 })
  const updated = await store.updateWorkflow(created.id, {
    revision: created.revision,
    nodes: [source, call, end],
    edges: [
      { id: 'parent-e1', from: source.id, to: call.id, fromPort: 'out' },
      { id: 'parent-e2', from: call.id, to: end.id, fromPort: 'out' },
    ],
  })
  return updated.id
}

afterEach(async () => {
  for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true })
})

describe('subflow and foreach', () => {
  it('runs a published subflow and merges its end output into the parent', async () => {
    const { store, engine } = await setup()
    const targetId = await makeTarget(store, '目标流程')
    const parentId = await makeParent(store, '父流程', 'control.subflow', targetId)
    const run = await engine.startRun(parentId, { accountId: 'k', startPayload: {} })
    const completed = await waitForRun(store, run.id, 'completed')
    const output = completed.nodes['parent-call']?.output as Record<string, unknown>
    expect(output.childRunId).toBeTruthy()
    expect(output.childWorkflowId).toBe(targetId)
    expect(output.childStatus).toBe('completed')
    expect((output.vars as Record<string, string>).lastItem).toBe('')
    expect(await store.getRun(output.childRunId as string)).toMatchObject({ status: 'completed' })
  })

  it('suspends on a child human task and continues when the child completes', async () => {
    const { store, engine } = await setup()
    const targetId = await makeTarget(store, '人工子流程', 'human')
    const parentId = await makeParent(store, '父流程带人工', 'control.subflow', targetId)
    const run = await engine.startRun(parentId, { accountId: 'k', startPayload: {} })
    const childId = await waitForChildId(store, run.id, 'parent-call')
    let taskId = ''
    const deadline = Date.now() + 4_000
    while (Date.now() < deadline) {
      const child = await store.getRun(childId)
      const task = child?.tasks.find(entry => entry.status === 'pending')
      if (task !== undefined) {
        taskId = task.id
        break
      }
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    expect(taskId).not.toBe('')
    const inbox = await store.listTasks('k')
    expect(inbox.some(task => task.runId === childId)).toBe(true)
    await engine.decideTask(childId, taskId, 'submitted', { task: '完成人工任务' }, '')
    const completed = await waitForRun(store, run.id, 'completed')
    const output = completed.nodes['parent-call']?.output as Record<string, unknown>
    expect(output.task).toBe('完成人工任务')
    expect(output.childStatus).toBe('completed')
  })

  it('runs a bounded foreach over a parent array with one child run per item', async () => {
    const { store, engine } = await setup()
    const targetId = await makeTarget(store, '遍历子流程')
    const parentId = await makeParent(store, '遍历父流程', 'control.foreach', targetId, {
      collection: 'items',
      itemKey: 'item',
      maxItems: 10,
    })
    const run = await engine.startRun(parentId, {
      accountId: 'k',
      startPayload: { items: ['A', 'B', 'C'] },
    })
    const completed = await waitForRun(store, run.id, 'completed')
    const output = completed.nodes['parent-call']?.output as {
      iterations?: number
      results?: Array<{ result?: { vars?: Record<string, string> } }>
    }
    expect(output.iterations).toBe(3)
    expect(output.results?.map(entry => entry.result?.vars?.lastItem)).toEqual(['A', 'B', 'C'])
    const children = (await store.listRuns('k'))
      .filter(entry => entry.workflowId === targetId)
    expect(children).toHaveLength(3)
    expect(children.every(entry => entry.status === 'completed')).toBe(true)
  })

  it('cancels an active child run when the parent is cancelled', async () => {
    const { store, engine } = await setup()
    const targetId = await makeTarget(store, '取消子流程', 'human')
    const parentId = await makeParent(store, '取消父流程', 'control.subflow', targetId)
    const run = await engine.startRun(parentId, { accountId: 'k' })
    const childId = await waitForChildId(store, run.id, 'parent-call')
    await engine.cancelRun(run.id)
    expect((await store.getRun(run.id))?.status).toBe('cancelled')
    const deadline = Date.now() + 2_000
    let child
    while (Date.now() < deadline) {
      child = await store.getRun(childId)
      if (child?.status === 'cancelled') break
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    expect(child?.status).toBe('cancelled')
    expect(child?.tasks.every(task => task.status === 'cancelled')).toBe(true)
  })

  it('iterates dataset.rows through the account-scoped data store', async () => {
    const { store, engine, data } = await setup()
    const targetId = await makeTarget(store, '数据集子流程', 'set', '{{item.itemName}}')
    const dataset = await data.createDataset({
      name: '数据集',
      format: 'json',
      source: 'test',
      truncated: false,
      rows: [{ itemName: '甲' }, { itemName: '乙' }],
    }, 'k')
    const parentId = await makeParent(store, '数据集循环', 'control.foreach', targetId, {
      collection: 'dataset.rows',
      itemKey: 'item',
      maxItems: 10,
    })
    const run = await engine.startRun(parentId, {
      accountId: 'k',
      startPayload: { dataset },
    })
    const completed = await waitForRun(store, run.id, 'completed')
    const output = completed.nodes['parent-call']?.output as {
      results?: Array<{ result?: { vars?: Record<string, string> } }>
    }
    expect(output.results?.map(entry => entry.result?.vars?.lastItem)).toEqual(['甲', '乙'])
  })

  it('rejects a subflow cycle', async () => {
    const { store, engine } = await setup()
    const self = await store.createWorkflow({ name: '自调用', accountId: 'k' })
    const source = createNode('source.manual', 'self-source', { x: 0, y: 0 })
    const call = createNode('control.subflow', 'self-call', { x: 220, y: 0 }, {
      fields: { workflowId: self.id },
    })
    const end = createNode('control.end', 'self-end', { x: 440, y: 0 })
    const updated = await store.updateWorkflow(self.id, {
      revision: self.revision,
      nodes: [source, call, end],
      edges: [
        { id: 'self-e1', from: source.id, to: call.id, fromPort: 'out' },
        { id: 'self-e2', from: call.id, to: end.id, fromPort: 'out' },
      ],
    })
    await store.publishWorkflow(updated.id, updated.revision)
    const run = await engine.startRun(updated.id, { accountId: 'k' })
    const failed = await waitForRun(store, run.id, 'failed')
    expect(failed.logs.some(log => log.text.includes('循环'))).toBe(true)
  })
})
