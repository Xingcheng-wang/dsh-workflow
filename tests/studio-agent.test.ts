import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createStudioAgentRunner,
  type StudioAgentQuestion,
  type StudioAgentRunInput,
  type StudioAgentRunner,
  type StudioAgentServices,
} from '../src/host/studio/agent-runner.js'
import { StudioEngine } from '../src/host/studio/engine.js'
import { StudioStore } from '../src/host/studio/store.js'
import { createNode } from '../src/shared/studio-registry.js'
import { createToolNode, normalizeCustomTool } from '../src/shared/studio-tools.js'
import type { StudioRun } from '../src/shared/studio.js'

const dirs: string[] = []
let ids = 0

async function waitForCompleted(store: StudioStore, runId: string): Promise<StudioRun> {
  const deadline = Date.now() + 3_000
  while (Date.now() < deadline) {
    const run = await store.getRun(runId)
    if (run?.status === 'completed') return run
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  throw new Error('timed out waiting for completed run')
}

async function waitForPendingTask(store: StudioStore, runId: string) {
  const deadline = Date.now() + 3_000
  while (Date.now() < deadline) {
    const run = await store.getRun(runId)
    const task = run?.tasks.find(entry => entry.status === 'pending')
    if (task !== undefined) return task
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  throw new Error('timed out waiting for pending task')
}

async function setupEngine(runner: StudioAgentRunner): Promise<{ store: StudioStore; engine: StudioEngine }> {
  const dir = await mkdtemp(join(tmpdir(), 'studio-agent-'))
  dirs.push(dir)
  const store = new StudioStore({ dir, idFactory: () => `agent-${++ids}` })
  const engine = new StudioEngine({ store, agentRunner: runner })
  await store.ready()
  return { store, engine }
}

function recordingRunner(record: { input?: StudioAgentRunInput }): StudioAgentRunner {
  return {
    available: () => true,
    async run(input) {
      record.input = input
      return {
        text: 'Agent 已处理上游输入。',
        sessionId: 'agent-session-1',
        model: { provider: 'test-provider', model: 'test-model', reasoningEffort: 'high' },
        toolCalls: [{
          id: 'call-1',
          name: 'shell',
          arguments: '{"command":"echo hi"}',
          status: 'completed',
          result: 'hi',
        }],
        reason: 'completed',
      }
    },
  }
}

async function createAgentWorkflow(
  store: StudioStore,
  fields: Record<string, unknown>,
): Promise<string> {
  const created = await store.createWorkflow({ name: 'Agent 执行测试', accountId: 'guest' })
  const source = createNode('source.manual', 'agent-source', { x: 0, y: 0 })
  const agent = createNode('agent.task', 'agent-task', { x: 220, y: 0 }, { fields })
  const end = createNode('control.end', 'agent-end', { x: 440, y: 0 })
  const updated = await store.updateWorkflow(created.id, {
    revision: created.revision,
    nodes: [source, agent, end],
    edges: [
      { id: 'agent-e1', from: source.id, to: agent.id, fromPort: 'out' },
      { id: 'agent-e2', from: agent.id, to: end.id, fromPort: 'out' },
    ],
  })
  return updated.id
}

afterEach(async () => {
  for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true })
})

describe('studio agent execution', () => {
  it('runs agent.task through the real runner with model and tool-call output', async () => {
    const record: { input?: StudioAgentRunInput } = {}
    const { store, engine } = await setupEngine(recordingRunner(record))
    const workflowId = await createAgentWorkflow(store, {
      prompt: '处理客户 {{customer}} 的请求。',
      provider: 'test-provider',
      model: 'test-model',
      reasoningEffort: 'high',
      maxTokens: 4_000,
      timeoutSeconds: 20,
    })
    const run = await engine.startRun(workflowId, {
      accountId: 'guest',
      startPayload: { customer: 'HANJIN' },
    })
    const completed = await waitForCompleted(store, run.id)
    expect(record.input?.prompt).toContain('处理客户 HANJIN 的请求。')
    expect(record.input?.prompt).toContain('上游输入')
    expect(record.input?.model).toMatchObject({
      provider: 'test-provider',
      model: 'test-model',
      reasoningEffort: 'high',
      maxTokens: 4_000,
    })
    expect(record.input?.timeoutMs).toBe(20_000)
    const output = completed.nodes['agent-task']?.output as Record<string, unknown>
    expect(output).toMatchObject({
      agent: 'dsh',
      simulated: false,
      text: 'Agent 已处理上游输入。',
      agentSessionId: 'agent-session-1',
    })
    expect((output.toolCalls as unknown[]).length).toBe(1)
    expect(completed.logs.some(log => log.text.includes('Agent 输出'))).toBe(true)
    expect(completed.logs.some(log => log.text.includes('Agent 完成'))).toBe(true)
  })

  it('puts an Agent question into the inbox and resumes after the answer', async () => {
    let asked: readonly StudioAgentQuestion[] = []
    const runner: StudioAgentRunner = {
      available: () => true,
      async run(input) {
        if (input.onQuestion === undefined) throw new Error('question callback missing')
        asked = [{
          id: 'port',
          question: '请选择目的港',
          options: [{ label: '釜山' }, { label: '仁川' }],
        }]
        const answer = await input.onQuestion(asked)
        const selected = answer.answers[0]?.selected[0] ?? ''
        return {
          text: `已收到港口：${selected}`,
          sessionId: 'agent-question-session',
          model: { provider: 'test', model: 'test' },
          toolCalls: [],
          reason: 'completed',
        }
      },
    }
    const { store, engine } = await setupEngine(runner)
    const workflowId = await createAgentWorkflow(store, {
      prompt: '确认目的港后生成建议。',
      allowQuestions: true,
    })
    const run = await engine.startRun(workflowId, { accountId: 'guest' })
    const task = await waitForPendingTask(store, run.id)
    expect(task.nodeTitle).toContain('提问')
    expect(task.payload).toMatchObject({ kind: 'agent-question' })
    expect(task.form[0]).toMatchObject({
      key: 'q0',
      type: 'select',
      options: [{ value: '釜山', label: '釜山' }, { value: '仁川', label: '仁川' }],
    })
    const current = await store.getRun(run.id)
    expect(current?.status).toBe('awaiting-human')
    const decided = await engine.decideTask(run.id, task.id, 'submitted', { q0: '釜山' }, '')
    expect(decided.status).toBe('submitted')
    expect(asked[0]?.id).toBe('port')
    const completed = await waitForCompleted(store, run.id)
    const output = completed.nodes['agent-task']?.output as Record<string, unknown>
    expect(output.text).toContain('已收到港口：釜山')
    expect(completed.logs.some(log => log.text.includes('Agent 提问已回答'))).toBe(true)
  })

  it('validates JSON output and merges declared handoff fields into downstream input', async () => {
    const record: { input?: StudioAgentRunInput } = {}
    const runner: StudioAgentRunner = {
      available: () => true,
      async run(input) {
        record.input = input
        return {
          text: '{"summary":"已完成修改","artifacts":["/work/report.md"],"nextAction":"review"}',
          sessionId: 'agent-json',
          model: { provider: 'test', model: 'test' },
          toolCalls: [],
          reason: 'completed',
        }
      },
    }
    const { store, engine } = await setupEngine(runner)
    const workflowId = await createAgentWorkflow(store, {
      prompt: '修改文件并交付。',
      expectedOutput: '生成 /work/report.md',
      outputFormat: 'json',
      outputFields: 'summary, artifacts',
      workspace: '/work',
    })
    const run = await engine.startRun(workflowId, {
      accountId: 'guest',
      startPayload: { customer: 'HANJIN' },
    })
    const completed = await waitForCompleted(store, run.id)
    expect(record.input?.prompt).toContain('产物要求')
    expect(record.input?.prompt).toContain('JSON 必须包含字段：summary, artifacts')
    expect(record.input?.cwd).toBe('/work')
    const output = completed.nodes['agent-task']?.output as Record<string, unknown>
    expect(output.summary).toBe('已完成修改')
    expect(output.artifacts).toEqual(['/work/report.md'])
    expect(output.nextAction).toBe('review')
    expect(output.data).toMatchObject({ summary: '已完成修改' })
  })

  it('fails when the Agent omits a declared JSON handoff field', async () => {
    const runner: StudioAgentRunner = {
      available: () => true,
      async run() {
        return {
          text: '{"summary":"只有摘要"}',
          sessionId: 'agent-json-missing',
          model: { provider: 'test', model: 'test' },
          toolCalls: [],
          reason: 'completed',
        }
      },
    }
    const { store, engine } = await setupEngine(runner)
    const workflowId = await createAgentWorkflow(store, {
      prompt: '修改文件并交付。',
      outputFormat: 'json',
      outputFields: 'summary, artifacts',
    })
    const run = await engine.startRun(workflowId, { accountId: 'guest' })
    const deadline = Date.now() + 2_000
    let failed: StudioRun | undefined
    while (Date.now() < deadline) {
      const current = await store.getRun(run.id)
      if (current?.status === 'failed') {
        failed = current
        break
      }
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    expect(failed?.status).toBe('failed')
    expect(failed?.logs.some(log => log.text.includes('缺少交接字段'))).toBe(true)
  })

  it('runs a custom agent tool through the runner instead of a simulator', async () => {
    const record: { input?: StudioAgentRunInput } = {}
    const { store, engine } = await setupEngine(recordingRunner(record))
    const parsed = normalizeCustomTool({
      id: 'customer-profile-tool',
      name: '客户档案',
      description: '整理客户档案',
      icon: 'user',
      handler: 'agent',
      parameters: [
        { key: 'company', label: '公司', type: 'text', required: true },
      ],
      messageTemplate: '',
      promptTemplate: '整理 {{company}} 的客户档案。',
      method: 'POST',
      urlTemplate: '',
      bodyTemplate: '',
      dryRun: true,
      version: 1,
      createdAt: '2026-12-08T00:00:00.000Z',
      updatedAt: '2026-12-08T00:00:00.000Z',
    })
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    const created = await store.createWorkflow({ name: '自定义 Agent 工具', accountId: 'guest' })
    const source = createNode('source.manual', 'tool-source', { x: 0, y: 0 })
    const toolNode = createToolNode(parsed.value, 'tool-agent', { x: 220, y: 0 })
    const end = createNode('control.end', 'tool-end', { x: 440, y: 0 })
    const updated = await store.updateWorkflow(created.id, {
      revision: created.revision,
      nodes: [source, toolNode, end],
      edges: [
        { id: 'tool-e1', from: source.id, to: toolNode.id, fromPort: 'out' },
        { id: 'tool-e2', from: toolNode.id, to: end.id, fromPort: 'out' },
      ],
    })
    const run = await engine.startRun(updated.id, {
      accountId: 'guest',
      startPayload: { company: 'HANJIN' },
    })
    const completed = await waitForCompleted(store, run.id)
    expect(record.input?.prompt).toContain('整理 HANJIN 的客户档案。')
    const output = completed.nodes['tool-agent']?.output as Record<string, unknown>
    expect(output.tool).toBe('客户档案')
    expect(output.agent).toBe('dsh')
    expect(output.simulated).toBe(false)
  })

  it('fails clearly when no DSH agent runner is attached', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'studio-agent-missing-'))
    dirs.push(dir)
    const store = new StudioStore({ dir })
    const engine = new StudioEngine({ store })
    await store.ready()
    const workflowId = await createAgentWorkflow(store, { prompt: '执行任务' })
    const run = await engine.startRun(workflowId, { accountId: 'guest' })
    const deadline = Date.now() + 2_000
    let failed: StudioRun | undefined
    while (Date.now() < deadline) {
      const current = await store.getRun(run.id)
      if (current?.status === 'failed') {
        failed = current
        break
      }
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    expect(failed?.status).toBe('failed')
    expect(failed?.logs.some(log => log.text.includes('DSH Agent 服务不可用'))).toBe(true)
  })
})

describe('studio agent runner', () => {
  it('creates a child agent, applies model settings, and captures text and tool calls', async () => {
    const events: Array<Record<string, unknown>> = []
    const appended: Array<{ type: string; data: unknown }> = []
    let disposed = false
    const listeners: Array<(session: unknown, event: unknown) => void> = []
    const agent = {
      id: 'agent-child-1',
      status: 'idle',
      session: {
        seq: 0,
        append(type: string, data: unknown) {
          appended.push({ type, data })
          return undefined
        },
      },
      ctx: {
        on(_event: 'session/event', listener: (session: unknown, event: unknown) => void) {
          listeners.push(listener)
          return () => { listeners.splice(listeners.indexOf(listener), 1) }
        },
      },
      followup(message: unknown) {
        events.push({ type: 'message', message })
        for (const event of [
          { type: 'turn/start', data: { turn: 1 } },
          { type: 'tool/call', data: { callId: 'call-1', name: 'shell', arguments: '{"command":"echo hi"}' } },
          {
            type: 'tool/result',
            data: {
              message: {
                toolCallId: 'call-1',
                isError: false,
                content: [{ type: 'text', text: 'hi' }],
              },
            },
          },
          {
            type: 'assistant/message',
            data: { message: { content: [{ type: 'text', text: '最终答案' }] } },
          },
          { type: 'turn/end', data: { reason: { kind: 'completed' } } },
        ]) {
          for (const listener of listeners) listener(agent.session, event)
        }
      },
      whenIdle: async () => undefined,
      cancel() {},
    }
    const services: StudioAgentServices = {
      agents: {
        async create(options) {
          expect(options.sessionId).toMatch(/^studio-/)
          expect(options.meta).toMatchObject({ cwd: '/work' })
          expect(options.meta).not.toHaveProperty('origin')
          expect(options.agentOptions).toMatchObject({
            provider: 'deepseek-official',
            model: 'deepseek-chat',
            reasoningEffort: 'high',
          })
          return {
            agent,
            async dispose() { disposed = true },
          }
        },
      },
      defaultModel: { currentSelection: () => ({ provider: 'deepseek-official', model: 'deepseek-chat' }) },
      llm: {
        listProviders: () => [{ id: 'deepseek-official', name: 'DeepSeek' }],
        listModels: async () => [{ id: 'deepseek-chat', name: 'DeepSeek Chat' }],
        resolveModelInfo: async () => ({
          reasoning: {
            efforts: [
              { id: 'off', name: 'Off' },
              { id: 'low', name: 'Low' },
              { id: 'high', name: 'High' },
              { id: 'max', name: 'Max' },
            ],
          },
        }),
      },
      subagents: { waitForTreeWork: async () => false },
      sessions: { flush: async () => true },
    }
    const runner = createStudioAgentRunner({ services: () => services, cwd: '/work' })
    const result = await runner.run({
      prompt: '执行任务',
      title: '测试 Agent',
      timeoutMs: 5_000,
      model: { reasoningEffort: 'high' },
    })
    expect(result.text).toBe('最终答案')
    expect(result.model).toMatchObject({
      provider: 'deepseek-official',
      model: 'deepseek-chat',
      reasoningEffort: 'high',
    })
    expect(result.toolCalls).toEqual([{
      id: 'call-1',
      name: 'shell',
      arguments: '{"command":"echo hi"}',
      status: 'completed',
      result: 'hi',
    }])
    expect(appended).toContainEqual({
      type: 'approval/policy',
      data: { policy: 'never', source: 'delegation' },
    })
    expect(events[0]?.type).toBe('message')
    expect(disposed).toBe(true)
  })

  it('routes ask_user_question through the injected question callback', async () => {
    const listeners = new Map<string, (request: unknown, next: () => Promise<unknown>) => Promise<unknown>>()
    let asked: readonly StudioAgentQuestion[] = []
    let registered: Record<string, unknown> | undefined
    let resolveIdle: (() => void) | undefined
    const idle = new Promise<void>(resolve => { resolveIdle = resolve })
    const agent = {
      id: 'agent-question-1',
      status: 'idle',
      session: { seq: 0, append: () => undefined },
      ctx: {
        on(event: string, listener: (...args: any[]) => any) {
          listeners.set(event, listener as (request: unknown, next: () => Promise<unknown>) => Promise<unknown>)
          return () => { listeners.delete(event) }
        },
      },
      followup() {
        void (async () => {
          const listener = listeners.get('user-questions/request')
          const answer = listener === undefined
            ? { answers: [] }
            : await listener({
                questions: [{
                  id: 'speed',
                  question: '选择处理速度',
                  options: [{ label: '快速' }, { label: '精细' }],
                }],
              }, async () => ({ answers: [] }))
          const selected = (answer as { answers: Array<{ selected: string[] }> }).answers[0]?.selected[0] ?? ''
          const emit = listeners.get('session/event')
          const send = (event: unknown): void => {
            ;(emit as unknown as ((session: unknown, event: unknown) => void) | undefined)?.(agent.session, event)
          }
          send({ type: 'turn/start', data: { turn: 1 } })
          send({
            type: 'assistant/message',
            data: { message: { content: [{ type: 'text', text: `收到速度：${selected}` }] } },
          })
          send({ type: 'turn/end', data: { reason: { kind: 'completed' } } })
          resolveIdle?.()
        })()
      },
      whenIdle: () => idle,
      cancel() {},
    }
    const services: StudioAgentServices = {
      agents: {
        async create(options) {
          options.setup?.({
            tools: {
              register(tool: unknown) {
                registered = tool as Record<string, unknown>
              },
            },
          }, agent)
          return { agent, async dispose() {} }
        },
      },
      defaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
    }
    const runner = createStudioAgentRunner({ services: () => services })
    const result = await runner.run({
      prompt: '执行任务',
      title: '提问测试',
      timeoutMs: 5_000,
      async onQuestion(questions) {
        asked = questions
        return { answers: [{ id: 'speed', selected: ['快速'] }] }
      },
    })
    expect(asked).toEqual([{
      id: 'speed',
      question: '选择处理速度',
      options: [{ label: '快速' }, { label: '精细' }],
    }])
    expect(result.text).toBe('收到速度：快速')
    expect(registered?.name).toBe('ask_user_question')
  })

  it('rejects an unsupported reasoning effort before creating the agent', async () => {
    let created = false
    const services: StudioAgentServices = {
      agents: {
        async create() {
          created = true
          throw new Error('should not create')
        },
      },
      defaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
      llm: {
        listProviders: () => [{ id: 'p', name: 'P' }],
        listModels: async () => [{ id: 'm', name: 'M' }],
        resolveModelInfo: async () => ({
          reasoning: { efforts: [{ id: 'low', name: 'Low' }] },
        }),
      },
    }
    const runner = createStudioAgentRunner({ services: () => services })
    await expect(runner.run({
      prompt: '执行任务',
      title: '测试 Agent',
      timeoutMs: 5_000,
      model: { provider: 'p', model: 'm', reasoningEffort: 'max' },
    })).rejects.toThrow(/不支持推理强度/)
    expect(created).toBe(false)
  })
})
