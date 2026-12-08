import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { StudioDataStore } from '../src/host/studio/data.js'
import { StudioEngine } from '../src/host/studio/engine.js'
import { StudioStore } from '../src/host/studio/store.js'
import type { StudioRun, StudioTask } from '../src/shared/studio.js'
import {
  createToolNode,
  normalizeCustomTool,
} from '../src/shared/studio-tools.js'
import { createNode } from '../src/shared/studio-registry.js'

const dirs: string[] = []

async function setup(): Promise<{ store: StudioStore; data: StudioDataStore; engine: StudioEngine }> {
  const dir = await mkdtemp(join(tmpdir(), 'studio-engine-'))
  dirs.push(dir)
  const store = new StudioStore({ dir })
  const data = new StudioDataStore({ dir: join(dir, 'data') })
  const engine = new StudioEngine({ store, data, agentDelayMs: 0 })
  await Promise.all([store.ready(), data.ready()])
  return { store, data, engine }
}

async function waitFor<T>(
  read: () => Promise<T | undefined>,
  timeoutMs = 5_000,
): Promise<T> {
  const started = Date.now()
  for (;;) {
    const value = await read()
    if (value !== undefined) return value
    if (Date.now() - started > timeoutMs) throw new Error('timed out waiting for run state')
    await new Promise(resolve => setTimeout(resolve, 15))
  }
}

async function pendingTask(store: StudioStore, runId: string): Promise<StudioTask> {
  return waitFor(async () => {
    const run = await store.getRun(runId)
    return run?.tasks.find(task => task.status === 'pending')
  })
}

async function runUntil(store: StudioStore, runId: string, status: StudioRun['status']): Promise<StudioRun> {
  return waitFor(async () => {
    const run = await store.getRun(runId)
    return run?.status === status ? run : undefined
  })
}

afterEach(async () => {
  for (const dir of dirs.splice(0)) {
    await rm(dir, { recursive: true, force: true })
  }
})

describe('studio engine demo', () => {
  it('runs the quote comparison, approval, booking wait and shipment path', async () => {
    const { store, engine } = await setup()
    const workflow = store.listWorkflows()[0]
    expect(workflow).toBeDefined()
    const run = await engine.startRun(workflow!.id)

    const inquiry = await pendingTask(store, run.id)
    expect(inquiry.nodeId).toBe('n-inquiry')
    expect(inquiry.mode).toBe('input')
    expect(inquiry.form.map(field => field.key)).toContain('customer')
    await engine.decideTask(run.id, inquiry.id, 'submitted', {
      customer: 'HANJIN TRADING',
      market: '韩国',
      product: '保温杯',
      quantity: 1200,
      targetPrice: 'USD 4.80',
    }, '询盘已核对')

    const approval = await pendingTask(store, run.id)
    expect(approval.nodeId).toBe('n-approval')
    expect(approval.mode).toBe('approval')
    const payload = approval.payload as Record<string, unknown>
    expect(Array.isArray(payload.quotes)).toBe(true)
    expect((payload.quotes as unknown[]).length).toBe(3)
    expect(typeof payload.message).toBe('string')

    await engine.decideTask(run.id, approval.id, 'approved', {}, '批准')
    const waiting = await runUntil(store, run.id, 'awaiting-event')
    expect(waiting.waits.some(wait => wait.nodeId === 'n-booking' && wait.status === 'pending')).toBe(true)

    await engine.receiveWait(run.id, 'n-booking', { soNumber: 'S/O-2026-001' })
    const completed = await runUntil(store, run.id, 'completed')
    expect(completed.nodes['n-end']?.status).toBe('succeeded')
    expect(completed.nodes['n-end-rejected']?.status).toBe('skipped')
    const booking = completed.nodes['n-booking']?.output as Record<string, unknown>
    expect(booking.soNumber).toBe('S/O-2026-001')
    expect(completed.logs.some(log => log.text.includes('运行完成'))).toBe(true)
  })

  it('routes a rejected quote to exception handling', async () => {
    const { store, engine } = await setup()
    const workflow = store.listWorkflows()[0]
    const run = await engine.startRun(workflow!.id)

    const inquiry = await pendingTask(store, run.id)
    await engine.decideTask(run.id, inquiry.id, 'submitted', {
      customer: 'KM TRADING',
      market: '韩国',
      product: '不锈钢锅',
      quantity: 800,
    }, '')

    const approval = await pendingTask(store, run.id)
    await engine.decideTask(run.id, approval.id, 'rejected', {}, '价格偏高')

    const exception = await pendingTask(store, run.id)
    expect(exception.nodeId).toBe('n-exception')
    expect(exception.mode).toBe('input')
    await engine.decideTask(run.id, exception.id, 'submitted', {
      reason: '价格偏高',
      nextAction: '重新询价',
    }, '')

    const completed = await runUntil(store, run.id, 'completed')
    expect(completed.nodes['n-end-rejected']?.status).toBe('succeeded')
    expect(completed.nodes['n-booking']?.status).toBe('skipped')
    expect(completed.nodes['n-ship']?.status).toBe('skipped')
  })


  it('runs the logistics source → optimize → feedback → supervise → review flow', async () => {
    const { store, data, engine } = await setup()
    const workflow = store.listWorkflows().find(entry => entry.name === '外贸物流择优与复盘')
    expect(workflow).toBeDefined()
    const run = await engine.startRun(workflow!.id)

    const approval = await pendingTask(store, run.id)
    expect(approval.nodeId).toBe('approve-plan')
    expect(approval.mode).toBe('approval')
    const before = await store.getRun(run.id)
    const sourceOutput = before?.nodes['src-quotes']?.output as Record<string, unknown>
    expect(sourceOutput.datasetId).toBeTruthy()
    expect((sourceOutput.dataset as { rowCount?: number }).rowCount).toBe(6)
    const optimize = before?.nodes['opt-best']?.output as Record<string, unknown>
    expect((optimize.best as { forwarder?: string }).forwarder).toBeTruthy()
    const recheck = before?.nodes['opt-recheck']?.output as Record<string, unknown>
    expect(recheck.stillBest).toBe(true)

    await engine.decideTask(run.id, approval.id, 'approved', {}, '确认方案')
    const waiting = await runUntil(store, run.id, 'awaiting-event')
    expect(waiting.waits.some(wait => wait.nodeId === 'track-departure' && wait.status === 'pending')).toBe(true)
    await engine.receiveWait(run.id, 'track-departure', { vessel: 'HANJIN BUSAN', event: 'departed' })
    const waitingArrival = await runUntil(store, run.id, 'awaiting-event')
    expect(waitingArrival.waits.some(wait => wait.nodeId === 'track-arrival' && wait.status === 'pending')).toBe(true)
    await engine.receiveWait(run.id, 'track-arrival', { vessel: 'HANJIN BUSAN', event: 'arrived' })

    const review = await pendingTask(store, run.id)
    expect(review.nodeId).toBe('review-logistics')
    await engine.decideTask(run.id, review.id, 'submitted', {
      actualFreight: 'USD 2045',
      actualTransitDays: 5,
      carrierRating: 'A',
    }, '按计划到港')

    const completed = await runUntil(store, run.id, 'completed')
    const exportOutput = completed.nodes['export-review']?.output as Record<string, unknown>
    const artifact = exportOutput.artifact as { name: string; runId: string }
    expect(artifact.name).toBe('logistics-review.json')
    const stored = await data.readArtifact(run.id, artifact.name)
    expect(stored?.content.toString('utf8')).toContain('HANJIN')
    expect(stored?.content.toString('utf8')).toContain('按计划到港')
    expect(completed.nodes['end-complete']?.status).toBe('succeeded')
  })



  it('routes a changed logistics quote into the feedback/update branch', async () => {
    const { store, engine } = await setup()
    const workflow = store.listWorkflows().find(entry => entry.name === '外贸物流择优与复盘')!
    const nodes = workflow.nodes.map(node => node.id === 'opt-recheck'
      ? { ...node, fields: { ...node.fields, simulateChange: true, changePercent: 20 } }
      : node)
    const updated = await store.updateWorkflow(workflow.id, {
      revision: workflow.revision,
      nodes,
      edges: workflow.edges,
    })
    const run = await engine.startRun(updated.id)
    const update = await pendingTask(store, run.id)
    expect(update.nodeId).toBe('update-plan')
    const before = await store.getRun(run.id)
    const recheck = before?.nodes['opt-recheck']?.output as Record<string, unknown>
    expect(recheck.changed).toBe(true)
    expect(before?.nodes['approve-plan']?.status).toBe('skipped')
    await engine.decideTask(run.id, update.id, 'submitted', {
      changedForwarder: 'COSCO',
      changeReason: '新报价更低',
      nextAction: '重新审批',
    }, '')
    const completed = await runUntil(store, run.id, 'completed')
    expect(completed.nodes['end-changed']?.status).toBe('succeeded')
    expect(completed.nodes['end-complete']?.status).toBe('skipped')
  })

  it('reads an uploaded CSV and exports a fixed artifact', async () => {
    const { store, data, engine } = await setup()
    const created = await store.createWorkflow({ name: '客户 CSV 导入' })
    const csv = [
      'customerCode,name,market',
      'C001,HANJIN,韩国',
      'C002,SINOKOR,韩国',
      '',
    ].join('\n')
    const file = await data.saveFile('customers.csv', Buffer.from(csv, 'utf8'), 'text/csv')
    const source = createNode('source.file', 'n-file', { x: 0, y: 0 }, {
      fields: {
        sourceFile: { fileId: file.id, fileName: file.name, size: file.size },
        format: 'csv',
        delimiter: ',',
        hasHeader: true,
        maxRows: 1000,
        datasetName: 'customers',
      },
    })
    const exporter = createNode('action.export', 'n-export', { x: 0, y: 0 }, {
      fields: { format: 'csv', fileName: 'customers.csv' },
    })
    const end = createNode('control.end', 'n-end', { x: 0, y: 0 })
    const updated = await store.updateWorkflow(created.id, {
      revision: created.revision,
      nodes: [source, exporter, end],
      edges: [
        { id: 'e-file-1', from: source.id, to: exporter.id, fromPort: 'out' },
        { id: 'e-file-2', from: exporter.id, to: end.id, fromPort: 'out' },
      ],
    })
    expect(updated.nodes).toHaveLength(3)
    const run = await engine.startRun(created.id)
    const completed = await runUntil(store, run.id, 'completed')
    const sourceOutput = completed.nodes['n-file']?.output as Record<string, unknown>
    const dataset = sourceOutput.dataset as { rowCount: number; name: string }
    expect(dataset.rowCount).toBe(2)
    expect(dataset.name).toBe('customers')
    const exportOutput = completed.nodes['n-export']?.output as Record<string, unknown>
    const artifact = exportOutput.artifact as { name: string }
    const stored = await data.readArtifact(run.id, artifact.name)
    expect(stored?.content.toString('utf8')).toContain('C001')
    expect(stored?.content.toString('utf8')).toContain('HANJIN')
  })


  it('injects workflow config and writes runtime variables', async () => {
    const { store, engine } = await setup()
    const created = await store.createWorkflow({ name: '配置与变量' })
    const source = createNode('source.sample', 'n-source', { x: 0, y: 0 })
    const setter = createNode('action.set', 'n-set', { x: 0, y: 0 }, {
      fields: { name: 'market', value: '{{config.defaultMarket}}' },
    })
    const end = createNode('control.end', 'n-end', { x: 0, y: 0 })
    const updated = await store.updateWorkflow(created.id, {
      revision: created.revision,
      nodes: [source, setter, end],
      edges: [
        { id: 'e-cfg-1', from: source.id, to: setter.id, fromPort: 'out' },
        { id: 'e-cfg-2', from: setter.id, to: end.id, fromPort: 'out' },
      ],
      config: [{ key: 'defaultMarket', value: '韩国' }],
    })
    const run = await engine.startRun(updated.id)
    const completed = await runUntil(store, run.id, 'completed')
    const output = completed.nodes['n-set']?.output as Record<string, unknown>
    expect((output.vars as Record<string, string>).market).toBe('韩国')
    expect(completed.config.defaultMarket).toBe('韩国')
  })

  it('executes a custom log tool with parameters and templates', async () => {
    const { store, engine } = await setup()
    const workflow = store.listWorkflows()[0]!
    const parsed = normalizeCustomTool({
      id: 'lane-note',
      name: '航线备注',
      description: '把航线写入运行日志',
      icon: 'search',
      handler: 'log',
      parameters: [
        { key: 'lane', label: '航线', type: 'text', required: true },
      ],
      messageTemplate: '航线：{{lane}}',
      version: 1,
      createdAt: '2026-12-08T00:00:00.000Z',
      updatedAt: '2026-12-08T00:00:00.000Z',
    })
    if (!parsed.ok) throw new Error(parsed.errors.join(','))
    const tool = createToolNode(parsed.value, 'n-tool', { x: 0, y: 0 })
    tool.fields.lane = '上海 → 釜山'
    const trigger = workflow.nodes.find(node => node.id === 'n-trigger')!
    const end = workflow.nodes.find(node => node.id === 'n-end')!
    await store.updateWorkflow(workflow.id, {
      revision: workflow.revision,
      nodes: [trigger, tool, end],
      edges: [
        { id: 'e-custom-1', from: trigger.id, to: tool.id, fromPort: 'out' },
        { id: 'e-custom-2', from: tool.id, to: end.id, fromPort: 'out' },
      ],
      tools: [parsed.value],
    })
    const run = await engine.startRun(workflow.id)
    const completed = await runUntil(store, run.id, 'completed')
    const output = completed.nodes['n-tool']?.output as Record<string, unknown>
    expect(output.tool).toBe('航线备注')
    expect(output.message).toBe('航线：上海 → 釜山')
    expect(completed.logs.some(log => log.text.includes('航线：上海 → 釜山'))).toBe(true)
  })
})
