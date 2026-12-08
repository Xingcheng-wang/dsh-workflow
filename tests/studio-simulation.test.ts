import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { StudioEngine } from '../src/host/studio/engine.js'
import { StudioStore } from '../src/host/studio/store.js'
import { createNode } from '../src/shared/studio-registry.js'
import type { StudioRun } from '../src/shared/studio.js'

const dirs: string[] = []

async function waitForRun(
  store: StudioStore,
  runId: string,
  status: StudioRun['status'],
): Promise<StudioRun> {
  const deadline = Date.now() + 3_000
  while (Date.now() < deadline) {
    const run = await store.getRun(runId)
    if (run?.status === status) return run
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  throw new Error(`timed out waiting for ${status}`)
}

afterEach(async () => {
  for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true })
})

describe('simulation provenance', () => {
  it('marks panel-delivered events as simulated in the wait, output and log', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'studio-simulation-'))
    dirs.push(dir)
    const store = new StudioStore({ dir })
    const engine = new StudioEngine({ store })
    await store.ready()
    const created = await store.createWorkflow({ name: '事件模拟测试', accountId: 'guest' })
    const source = createNode('source.manual', 'sim-source', { x: 0, y: 0 })
    const wait = createNode('control.wait', 'sim-wait', { x: 220, y: 0 }, {
      fields: { eventKey: 'carrier-event' },
    })
    const end = createNode('control.end', 'sim-end', { x: 440, y: 0 })
    const updated = await store.updateWorkflow(created.id, {
      revision: created.revision,
      nodes: [source, wait, end],
      edges: [
        { id: 'sim-e1', from: source.id, to: wait.id, fromPort: 'out' },
        { id: 'sim-e2', from: wait.id, to: end.id, fromPort: 'out' },
      ],
    })
    const run = await engine.startRun(updated.id, { accountId: 'guest' })
    await waitForRun(store, run.id, 'awaiting-event')
    const received = await engine.receiveWait(run.id, 'sim-wait', {
      vessel: 'TEST VESSEL',
    }, true)
    expect(received.simulated).toBe(true)
    const completed = await waitForRun(store, run.id, 'completed')
    expect(completed.waits.find(entry => entry.nodeId === 'sim-wait')?.simulated).toBe(true)
    expect((completed.nodes['sim-wait']?.output as Record<string, unknown>).simulated).toBe(true)
    expect(completed.logs.some(log => log.text.includes('模拟事件'))).toBe(true)
  })
})
