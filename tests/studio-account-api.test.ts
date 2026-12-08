import { createServer } from 'node:http'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createStudioApi } from '../src/host/studio/api.js'
import { StudioAccountStore } from '../src/host/studio/accounts.js'
import { StudioDataStore } from '../src/host/studio/data.js'
import { StudioEngine } from '../src/host/studio/engine.js'
import { StudioStore } from '../src/host/studio/store.js'
import { normalizeCustomTool } from '../src/shared/studio-tools.js'
import type { CustomToolDefinition } from '../src/shared/studio.js'
import { listenSafe } from './support/listen-safe.js'

let dir: string
let store: StudioStore
let data: StudioDataStore
let engine: StudioEngine
let accounts: StudioAccountStore
let api: ReturnType<typeof createStudioApi>
let server: ReturnType<typeof createServer>
let base: string
let cookie: string | undefined
let ids = 0

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'studio-account-api-'))
  store = new StudioStore({ dir })
  data = new StudioDataStore({ dir: join(dir, 'data') })
  engine = new StudioEngine({ store, data, agentDelayMs: 0 })
  accounts = new StudioAccountStore({
    dir,
    idFactory: () => `acc-api-${++ids}`,
  })
  api = createStudioApi({
    store,
    engine,
    data,
    accounts,
    maxBodyBytes: 64 * 1024,
  })
  server = createServer((req, res) => {
    void api.handler(req, res, { principal: { kind: 'owner' } })
  })
  const port = await listenSafe(server)
  base = `http://127.0.0.1:${port}/trade-flow-studio/api`
  cookie = undefined
  await Promise.all([store.ready(), data.ready(), accounts.ready()])
})

afterEach(async () => {
  await api.dispose()
  await new Promise<void>(resolve => server.close(() => resolve()))
  await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 25 })
})

function makeTool(id: string, name = '账户工具'): CustomToolDefinition {
  const parsed = normalizeCustomTool({
    id,
    name,
    description: '账户隔离测试工具',
    icon: 'zap',
    handler: 'log',
    parameters: [],
    messageTemplate: 'ok',
    promptTemplate: '',
    method: 'POST',
    urlTemplate: '',
    bodyTemplate: '',
    dryRun: true,
    version: 1,
    createdAt: '2026-12-08T00:00:00.000Z',
    updatedAt: '2026-12-08T00:00:00.000Z',
  })
  if (!parsed.ok) throw new Error(parsed.errors.join(','))
  return parsed.value
}

interface RequestOptions {
  cookie?: string | null
}

async function request(
  method: string,
  path: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<{ response: Response; body: Record<string, unknown>; setCookie: string | null }> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['content-type'] = 'application/json'
  const activeCookie = options.cookie === undefined
    ? cookie
    : options.cookie === null ? undefined : options.cookie
  if (activeCookie !== undefined && activeCookie !== '') headers.cookie = activeCookie
  const response = await fetch(`${base}${path}`, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const setCookie = response.headers.get('set-cookie')
  if (setCookie !== null) {
    const pair = setCookie.split(';', 1)[0] ?? ''
    cookie = pair.endsWith('=') ? undefined : pair
  }
  const text = await response.text()
  let parsed: unknown
  try {
    parsed = text === '' ? {} : JSON.parse(text)
  } catch {
    parsed = {}
  }
  return {
    response,
    body: typeof parsed === 'object' && parsed !== null
      ? parsed as Record<string, unknown>
      : {},
    setCookie,
  }
}

describe('studio account API', () => {
  it('starts as guest and logs into the seeded K account', async () => {
    const before = await request('GET', '/account')
    expect(before.response.status).toBe(200)
    expect(before.body.account).toMatchObject({ id: 'guest', name: '游客', guest: true })
    expect(before.body.tools).toEqual([])

    const login = await request('POST', '/account/login', { name: 'K', password: 'K' })
    expect(login.response.status).toBe(200)
    expect(login.setCookie).toContain('HttpOnly')
    expect(login.setCookie).toContain('SameSite=Strict')
    expect(login.setCookie).toContain('Path=/trade-flow-studio/api')
    expect(login.body.account).toMatchObject({ id: 'k', name: 'K', builtin: true })
    expect((login.body.tools as unknown[]).length).toBeGreaterThanOrEqual(4)

    const after = await request('GET', '/account')
    expect(after.body.account).toMatchObject({ id: 'k', name: 'K' })

    const logout = await request('POST', '/account/logout', {})
    expect(logout.response.status).toBe(200)
    expect(logout.body.account).toMatchObject({ id: 'guest', name: '游客' })
  })

  it('saves tools only in the current account and rejects stale account writes', async () => {
    const registered = await request('POST', '/account/register', {
      name: '业务一组',
      password: 'pw-one',
    })
    expect(registered.response.status).toBe(201)
    const accountId = (registered.body.account as { id: string }).id

    const saved = await request('POST', '/account/tools', {
      accountId,
      tool: makeTool('team-tool', '业务工具'),
    })
    expect(saved.response.status).toBe(201)
    expect((saved.body.tool as { id: string }).id).toBe('team-tool')

    const own = await request('GET', '/account')
    expect((own.body.tools as Array<{ id: string }>).map(tool => tool.id)).toContain('team-tool')

    await request('POST', '/account/logout', {})
    const guest = await request('GET', '/account')
    expect(guest.body.tools).toEqual([])

    const stale = await request('POST', '/account/tools', {
      accountId,
      tool: makeTool('stale-tool', '不应保存'),
    })
    expect(stale.response.status).toBe(401)

    await request('POST', '/account/login', { name: 'K', password: 'K' })
    const k = await request('GET', '/account')
    expect((k.body.tools as Array<{ id: string }>).some(tool => tool.id === 'team-tool')).toBe(false)

    await request('POST', '/account/login', { name: '业务一组', password: 'pw-one' })
    const again = await request('GET', '/account')
    expect((again.body.tools as Array<{ id: string }>).map(tool => tool.id)).toContain('team-tool')
  })

  it('changes passwords and deletes a custom account', async () => {
    const registered = await request('POST', '/account/register', {
      name: '临时账户',
      password: 'pw-old',
    })
    const accountId = (registered.body.account as { id: string }).id

    const wrong = await request('POST', '/account/password', {
      accountId,
      currentPassword: 'wrong',
      newPassword: 'pw-new',
    })
    expect(wrong.response.status).toBe(401)

    const changed = await request('POST', '/account/password', {
      accountId,
      currentPassword: 'pw-old',
      newPassword: 'pw-new',
    })
    expect(changed.response.status).toBe(200)

    await request('POST', '/account/logout', {})
    const oldLogin = await request('POST', '/account/login', {
      name: '临时账户',
      password: 'pw-old',
    })
    expect(oldLogin.response.status).toBe(401)
    const newLogin = await request('POST', '/account/login', {
      name: '临时账户',
      password: 'pw-new',
    })
    expect(newLogin.response.status).toBe(200)

    const removed = await request('POST', '/account/delete', {
      accountId,
      password: 'pw-new',
    })
    expect(removed.response.status).toBe(200)
    expect(removed.body.account).toMatchObject({ id: 'guest' })

    await request('POST', '/account/login', { name: 'K', password: 'K' })
    const protectedDelete = await request('POST', '/account/delete', {
      accountId: 'k',
      password: 'K',
    })
    expect(protectedDelete.response.status).toBe(403)
  })

  it('falls back to guest for a tampered session cookie', async () => {
    const response = await request('GET', '/account', undefined, {
      cookie: 'tf_account_session=not-a-valid-token',
    })
    expect(response.response.status).toBe(200)
    expect(response.body.account).toMatchObject({ id: 'guest', name: '游客' })
    expect(response.body.tools).toEqual([])
    expect(response.setCookie).toContain('Max-Age=0')
  })

  it('scopes workflows, runs, and inbox tasks by account', async () => {
    const guestBootstrap = await request('GET', '/bootstrap')
    const guestWorkflows = guestBootstrap.body.workflows as Array<{ id: string; name: string }>
    expect(guestWorkflows).toHaveLength(1)
    expect(guestWorkflows[0]?.name).toContain('新手教学')
    const guestWorkflowId = guestWorkflows[0]!.id

    const started = await request('POST', `/workflows/${guestWorkflowId}/runs`, {})
    expect(started.response.status).toBe(202)
    const guestRun = started.body.run as { id: string; accountId: string }
    expect(guestRun.accountId).toBe('guest')

    const kLogin = await request('POST', '/account/login', { name: 'K', password: 'K' })
    expect(kLogin.response.status).toBe(200)
    const kWorkflows = (await request('GET', '/workflows')).body.workflows as Array<{
      id: string
      name: string
    }>
    expect(kWorkflows).toHaveLength(2)
    expect(kWorkflows.some(workflow => workflow.name.includes('外贸物流'))).toBe(true)
    expect(kWorkflows.some(workflow => workflow.id === guestWorkflowId)).toBe(false)

    const crossWorkflow = await request('GET', `/workflows/${guestWorkflowId}`)
    expect(crossWorkflow.response.status).toBe(404)
    const crossRun = await request('GET', `/runs/${guestRun.id}`)
    expect(crossRun.response.status).toBe(404)
    const crossStart = await request('POST', `/workflows/${guestWorkflowId}/runs`, {})
    expect(crossStart.response.status).toBe(404)
    expect((await request('GET', '/runs')).body.runs).toEqual([])
    expect((await request('GET', '/tasks')).body.tasks).toEqual([])

    await request('POST', '/account/logout', {})
    const guestRunAgain = await request('GET', `/runs/${guestRun.id}`)
    expect(guestRunAgain.response.status).toBe(200)
    expect((guestRunAgain.body.run as { accountId: string }).accountId).toBe('guest')
    let guestTasks: Array<{ runId: string }> = []
    for (let attempt = 0; attempt < 50; attempt += 1) {
      guestTasks = (await request('GET', '/tasks')).body.tasks as Array<{ runId: string }>
      if (guestTasks.some(task => task.runId === guestRun.id)) break
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    expect(guestTasks.some(task => task.runId === guestRun.id)).toBe(true)
  })
})
