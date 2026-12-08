import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import type { StudioAgentRunner } from '../src/host/studio/agent-runner.js'
import { StudioEngine } from '../src/host/studio/engine.js'
import { StudioStore } from '../src/host/studio/store.js'
import { createDemoWorkflowInput, createNode } from '../src/shared/studio-registry.js'
import type { StudioWorkflow } from '../src/shared/studio.js'

const dirs: string[] = []
let ids = 0

const fakeAgent: StudioAgentRunner = {
  available: () => true,
  async run() {
    return {
      text: '教学 Agent 已执行。',
      sessionId: 'agent-test',
      model: { provider: 'test', model: 'test' },
      toolCalls: [],
      reason: 'completed',
    }
  },
}

async function setup(): Promise<{ dir: string; store: StudioStore; engine: StudioEngine }> {
  const dir = await mkdtemp(join(tmpdir(), 'studio-scope-'))
  dirs.push(dir)
  const store = new StudioStore({ dir, idFactory: () => `scope-${++ids}` })
  const engine = new StudioEngine({ store, agentDelayMs: 0, agentRunner: fakeAgent })
  await store.ready()
  return { dir, store, engine }
}

async function pendingTask(store: StudioStore, runId: string) {
  const deadline = Date.now() + 2_000
  while (Date.now() < deadline) {
    const run = await store.getRun(runId)
    const task = run?.tasks.find(entry => entry.status === 'pending')
    if (task !== undefined) return task
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  throw new Error('timed out waiting for a pending task')
}

async function completedRun(store: StudioStore, runId: string) {
  const deadline = Date.now() + 2_000
  while (Date.now() < deadline) {
    const run = await store.getRun(runId)
    if (run?.status === 'completed') return run
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  throw new Error('timed out waiting for a completed run')
}

afterEach(async () => {
  for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true })
})

describe('account-scoped workflows', () => {
  it('seeds one guest tutorial and keeps the trade demos in K', async () => {
    const { store } = await setup()
    const guest = store.listWorkflows('guest')
    const demo = store.listWorkflows('k')
    expect(guest).toHaveLength(1)
    expect(guest[0]?.name).toContain('新手教学')
    expect(guest[0]?.accountId).toBe('guest')
    expect(guest[0]?.nodes.some(node => node.typeId.startsWith('trade.'))).toBe(false)
    expect(demo.map(workflow => workflow.name).sort()).toEqual([
      '中韩贸易 · 询盘到出运',
      '外贸物流择优与复盘',
    ])
    expect(demo.every(workflow => workflow.accountId === 'k')).toBe(true)
  })

  it('creates and resolves workflows within the requested account only', async () => {
    const { store } = await setup()
    const created = await store.createWorkflow({ name: '游客流程', accountId: 'guest' })
    expect(created.accountId).toBe('guest')
    expect(store.listWorkflows('guest').some(workflow => workflow.id === created.id)).toBe(true)
    expect(store.listWorkflows('k').some(workflow => workflow.id === created.id)).toBe(false)
    expect(store.getWorkflow(created.id, 'k')).toBeUndefined()
    expect(store.getWorkflow(created.id, 'guest')?.name).toBe('游客流程')
    await expect(store.updateWorkflow(created.id, {
      revision: created.revision,
      name: '不应修改',
    }, 'k')).rejects.toMatchObject({ code: 'not-found' })
    await expect(store.publishWorkflow(created.id, created.revision, 'k'))
      .rejects.toMatchObject({ code: 'not-found' })
    await expect(store.deleteWorkflow(created.id, 'k'))
      .rejects.toMatchObject({ code: 'not-found' })

    const demo = createDemoWorkflowInput()
    await expect(store.updateWorkflow(created.id, {
      revision: created.revision,
      nodes: demo.nodes,
      edges: demo.edges,
    }, 'guest')).rejects.toMatchObject({ code: 'invalid-input' })

    const sample = createNode('source.sample', 'sample-source', { x: 0, y: 0 })
    const end = createNode('control.end', 'sample-end', { x: 200, y: 0 })
    await expect(store.updateWorkflow(created.id, {
      revision: created.revision,
      nodes: [sample, end],
      edges: [{ id: 'sample-edge', from: sample.id, to: end.id, fromPort: 'out' }],
    }, 'guest')).rejects.toMatchObject({ code: 'invalid-input' })
  })

  it('runs the guest tutorial standard path through intake to completion', async () => {
    const { store, engine } = await setup()
    const guest = store.listWorkflows('guest')[0]!
    const run = await engine.startRun(guest.id, { accountId: 'guest', startPayload: {} })
    const task = await pendingTask(store, run.id)
    await engine.decideTask(run.id, task.id, 'submitted', {
      accountName: '游客',
      task: '体验教学流程',
      mode: 'standard',
    }, '')
    const deadline = Date.now() + 3_000
    let completed
    while (Date.now() < deadline) {
      const current = await store.getRun(run.id)
      if (current?.status === 'completed') {
        completed = current
        break
      }
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    expect(completed?.status).toBe('completed')
    expect(completed?.nodes['tutorial-default']?.status).toBe('succeeded')
    expect(completed?.nodes['tutorial-end-standard']?.status).toBe('succeeded')
    expect(completed?.nodes['tutorial-end-approved']?.status).toBe('skipped')
  })

  it('runs the guest tutorial approval path through parallel execution', async () => {
    const { store, engine } = await setup()
    const guest = store.listWorkflows('guest')[0]!
    const run = await engine.startRun(guest.id, { accountId: 'guest', startPayload: {} })
    const intake = await pendingTask(store, run.id)
    await engine.decideTask(run.id, intake.id, 'submitted', {
      accountName: '游客',
      task: '体验审批路径',
      mode: 'approval',
    }, '')
    const approval = await pendingTask(store, run.id)
    expect(approval.nodeId).toBe('tutorial-approval')
    await engine.decideTask(run.id, approval.id, 'approved', {}, '同意')
    const deadline = Date.now() + 3_000
    let completed
    while (Date.now() < deadline) {
      const current = await store.getRun(run.id)
      if (current?.status === 'completed') {
        completed = current
        break
      }
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    expect(completed?.status).toBe('completed')
    expect(completed?.nodes['tutorial-end-approved']?.status).toBe('succeeded')
    expect(completed?.nodes['tutorial-agent']?.status).toBe('succeeded')
    expect(completed?.nodes['tutorial-end-standard']?.status).toBe('skipped')
  })

  it('scopes runs and inbox tasks to the workflow account', async () => {
    const { store, engine } = await setup()
    const guest = store.listWorkflows('guest')[0]!
    const run = await engine.startRun(guest.id, { accountId: 'guest' })
    expect(run.accountId).toBe('guest')
    await pendingTask(store, run.id)

    expect((await store.listRuns('guest')).map(entry => entry.id)).toContain(run.id)
    expect(await store.listRuns('k')).toHaveLength(0)
    expect((await store.listTasks('guest')).some(task => task.runId === run.id)).toBe(true)
    expect(await store.listTasks('k')).toHaveLength(0)
    const guestBootstrap = await store.bootstrap('guest')
    expect(guestBootstrap.workflows.every(workflow => workflow.accountId === 'guest')).toBe(true)
    expect(guestBootstrap.runs.map(entry => entry.id)).toContain(run.id)
    const demoBootstrap = await store.bootstrap('k')
    expect(demoBootstrap.runs).toHaveLength(0)
    expect(demoBootstrap.tasks).toHaveLength(0)
  })

  it('purges an account workflow and terminal run when the account is deleted', async () => {
    const { store, engine } = await setup()
    const created = await store.createWorkflow({ name: '临时账户流程', accountId: 'acc-temp' })
    const run = await engine.startRun(created.id, { accountId: 'acc-temp' })
    await completedRun(store, run.id)
    expect(store.listWorkflows('acc-temp')).toHaveLength(1)
    expect(await store.listRuns('acc-temp')).toHaveLength(1)

    const purged = await store.purgeAccount('acc-temp')
    expect(purged).toEqual({ workflows: 1, runs: 1 })
    expect(store.listWorkflows('acc-temp')).toHaveLength(0)
    expect(await store.getRun(run.id)).toBeUndefined()
    expect(await store.listRuns('acc-temp')).toHaveLength(0)
    expect(store.listWorkflows('guest').length).toBeGreaterThan(0)
  })

  it('upgrades the old guest tutorial to the comprehensive version', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'studio-scope-tutorial-'))
    dirs.push(dir)
    const now = '2026-12-08T00:00:00.000Z'
    const source = createNode('source.manual', 'old-start', { x: 0, y: 0 })
    const end = createNode('control.end', 'old-end', { x: 200, y: 0 })
    const oldTutorial = {
      id: 'wf-old-tutorial',
      accountId: 'guest',
      name: '新手教学 · 账户与流程',
      description: '旧教学',
      status: 'draft' as const,
      revision: 1,
      version: 1,
      publishedVersion: null,
      publishedAt: null,
      nodes: [source, end],
      edges: [{ id: 'old-edge', from: source.id, to: end.id, fromPort: 'out' }],
      tools: [],
      config: [],
      createdAt: now,
      updatedAt: now,
    }
    await writeFile(join(dir, 'workflows.json'), `${JSON.stringify({
      formatVersion: 1,
      updatedAt: now,
      demoSeeded: true,
      guestTutorialSeeded: true,
      tutorialVersion: 1,
      workflows: [oldTutorial],
    }, null, 2)}\n`, 'utf8')

    const store = new StudioStore({ dir })
    await store.ready()
    const guest = store.listWorkflows('guest')
    expect(guest).toHaveLength(1)
    expect(guest[0]?.name).toContain('完整流程')
    expect(guest[0]?.nodes.some(node => node.typeId === 'control.exclusive')).toBe(true)
    expect(guest[0]?.nodes.some(node => node.typeId === 'human.approval')).toBe(true)
  })

  it('migrates unowned legacy workflows into K and adds the guest tutorial', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'studio-scope-legacy-'))
    dirs.push(dir)
    const demo = createDemoWorkflowInput()
    const now = '2026-12-08T00:00:00.000Z'
    const legacy: Omit<StudioWorkflow, 'accountId'> = {
      id: 'wf-legacy',
      name: demo.name,
      description: demo.description,
      status: 'draft',
      revision: 1,
      version: 1,
      publishedVersion: null,
      publishedAt: null,
      nodes: demo.nodes,
      edges: demo.edges,
      tools: [],
      config: [],
      createdAt: now,
      updatedAt: now,
    }
    await writeFile(join(dir, 'workflows.json'), `${JSON.stringify({
      formatVersion: 1,
      updatedAt: now,
      demoSeeded: true,
      workflows: [legacy],
    }, null, 2)}\n`, 'utf8')

    const store = new StudioStore({ dir })
    await store.ready()
    expect(store.getWorkflow('wf-legacy')?.accountId).toBe('k')
    expect(store.listWorkflows('guest').map(workflow => workflow.name).join('')).toContain('新手教学')
    expect(store.listWorkflows('k').some(workflow => workflow.id === 'wf-legacy')).toBe(true)
    expect(store.listWorkflows('guest').some(workflow => workflow.id === 'wf-legacy')).toBe(false)
    const guest = store.listWorkflows('guest')
    expect(guest).toHaveLength(1)
  })
})
