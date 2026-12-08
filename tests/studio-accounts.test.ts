import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { StudioAccountStore } from '../src/host/studio/accounts.js'
import { normalizeCustomTool } from '../src/shared/studio-tools.js'
import type { CustomToolDefinition } from '../src/shared/studio.js'

const dirs: string[] = []
let ids = 0

async function setup(): Promise<{ dir: string; store: StudioAccountStore }> {
  const dir = await mkdtemp(join(tmpdir(), 'studio-accounts-'))
  dirs.push(dir)
  let ticks = 0
  const store = new StudioAccountStore({
    dir,
    now: () => new Date(1_700_000_000_000 + (++ticks) * 1_000),
    idFactory: () => `acc-${++ids}`,
  })
  await store.ready()
  return { dir, store }
}

function makeTool(id: string, name = '测试工具', trade = false): CustomToolDefinition {
  const parsed = normalizeCustomTool({
    id,
    name,
    description: '测试用账户工具',
    icon: 'zap',
    handler: 'log',
    parameters: [{ key: 'message', label: '内容', type: 'text' }],
    messageTemplate: '{{message}}',
    promptTemplate: '',
    method: 'POST',
    urlTemplate: '',
    bodyTemplate: '',
    dryRun: true,
    ...(trade ? { trade: true } : {}),
    version: 1,
    createdAt: '2026-12-08T00:00:00.000Z',
    updatedAt: '2026-12-08T00:00:00.000Z',
  })
  if (!parsed.ok) throw new Error(parsed.errors.join(','))
  return parsed.value
}

afterEach(async () => {
  for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true })
})

describe('studio accounts', () => {
  it('defaults to guest and seeds the K trade tool library', async () => {
    const { dir, store } = await setup()
    const guest = await store.getSession('guest')
    expect(guest.account).toMatchObject({ id: 'guest', name: '游客', guest: true })
    expect(guest.tools).toHaveLength(0)
    expect(guest.accounts.map(account => account.id)).toEqual(['guest', 'k'])

    const login = await store.login('K', 'K')
    expect(login.accountId).toBe('k')
    expect(login.token).toBeTruthy()
    const demo = await store.getSession('k')
    expect(demo.tools).toHaveLength(4)
    expect(demo.tools.every(tool => tool.trade === true && tool.builtin === true)).toBe(true)
    expect(demo.account.usesDefaultPassword).toBe(true)
    expect(await store.accountIdForToken(login.token)).toBe('k')

    const raw = await readFile(join(dir, 'accounts.json'), 'utf8')
    expect(raw).not.toContain('"hash": "K"')
    expect(raw).not.toContain('"password": "K"')
    await expect(store.login('K', 'wrong')).rejects.toMatchObject({ code: 'unauthorized' })
    await expect(store.login('游客', '')).resolves.toEqual({ accountId: 'guest' })
  })

  it('registers an account and isolates tool libraries', async () => {
    const { store } = await setup()
    const registered = await store.register('业务一组', 'pw-one')
    const accountId = registered.accountId
    expect(accountId).not.toBe('guest')
    expect((await store.getSession(accountId)).tools).toHaveLength(0)

    await store.saveTool(accountId, makeTool('team-tool', '业务工具'))
    expect((await store.getSession(accountId)).tools.map(tool => tool.id)).toEqual(['team-tool'])
    expect((await store.getSession('guest')).tools).toHaveLength(0)
    expect((await store.getSession('k')).tools.some(tool => tool.id === 'team-tool')).toBe(false)

    await expect(store.register('业务一组', 'another')).rejects.toMatchObject({ code: 'conflict' })
    await expect(store.register('k', 'another')).rejects.toMatchObject({ code: 'conflict' })
  })

  it('changes passwords, invalidates old sessions and can delete custom accounts', async () => {
    const { store } = await setup()
    const registered = await store.register('临时账户', 'pw-old')
    const accountId = registered.accountId
    const oldToken = await store.changePassword(accountId, 'pw-old', 'pw-new')

    await expect(store.login('临时账户', 'pw-old')).rejects.toMatchObject({ code: 'unauthorized' })
    const nextLogin = await store.login('临时账户', 'pw-new')
    expect(nextLogin.token).toBeTruthy()
    expect(await store.accountIdForToken(registered.token)).toBeUndefined()
    expect(await store.accountIdForToken(oldToken)).toBe(accountId)

    await expect(store.deleteAccount(accountId, 'wrong')).rejects.toMatchObject({ code: 'unauthorized' })
    await store.deleteAccount(accountId, 'pw-new')
    expect((await store.getSession(accountId)).account.id).toBe('guest')
    await expect(store.login('临时账户', 'pw-new')).rejects.toMatchObject({ code: 'unauthorized' })
  })

  it('protects built-in accounts and keeps K tools after a password change', async () => {
    const { store } = await setup()
    await expect(store.deleteAccount('guest', '')).rejects.toMatchObject({ code: 'forbidden' })
    await expect(store.deleteAccount('k', 'K')).rejects.toMatchObject({ code: 'forbidden' })
    await store.changePassword('k', 'K', 'K2')
    const demo = await store.getSession('k')
    expect(demo.tools).toHaveLength(4)
    expect(demo.account.usesDefaultPassword).toBe(false)
    await expect(store.login('K', 'K')).rejects.toMatchObject({ code: 'unauthorized' })
    await expect(store.login('K', 'K2')).resolves.toMatchObject({ accountId: 'k' })
  })

  it('migrates legacy workflow tools into the K library once', async () => {
    const { store } = await setup()
    const tool = makeTool('legacy-tool', '历史工具')
    expect(await store.migrateLegacyTools([tool])).toBe(1)
    expect((await store.getSession('k')).tools.some(entry => entry.id === 'legacy-tool')).toBe(true)
    expect((await store.getSession('guest')).tools).toHaveLength(0)
    expect(await store.migrateLegacyTools([tool])).toBe(0)
  })

  it('only lets K store trade-flagged tools', async () => {
    const { store } = await setup()
    const tradeTool = makeTool('only-k', '外贸工具', true)
    await expect(store.saveTool('guest', tradeTool)).rejects.toMatchObject({ code: 'invalid-input' })
    await expect(store.saveTool('k', tradeTool)).resolves.toMatchObject({ id: 'only-k' })
  })

  it('removes obsolete duplicate seed tools while keeping the concise trade library', async () => {
    const { dir, store } = await setup()
    const file = join(dir, 'accounts.json')
    const raw = JSON.parse(await readFile(file, 'utf8')) as {
      seedVersion?: number
      tools: Record<string, CustomToolDefinition[]>
    }
    raw.seedVersion = 1
    raw.tools.k = (raw.tools.k ?? []).filter(tool => tool.id !== 'trade-customer-profile')
    raw.tools.k.push({ ...makeTool('trade-quote-compare', '旧报价工具', true), builtin: true, version: 1 })
    await writeFile(file, `${JSON.stringify(raw, null, 2)}\n`, 'utf8')

    const reopened = new StudioAccountStore({ dir })
    await reopened.ready()
    const tools = (await reopened.getSession('k')).tools
    expect(tools.some(tool => tool.id === 'trade-quote-compare')).toBe(false)
    expect(tools.some(tool => tool.id === 'trade-customer-profile')).toBe(true)
    expect(tools).toHaveLength(4)
  })

  it('moves legacy guest tools to K exactly once', async () => {
    const { dir, store } = await setup()
    await store.saveTool('guest', makeTool('guest-legacy', '旧游客工具'))
    const file = join(dir, 'accounts.json')
    const raw = JSON.parse(await readFile(file, 'utf8')) as { ownershipVersion?: number }
    raw.ownershipVersion = 0
    await writeFile(file, `${JSON.stringify(raw, null, 2)}\n`, 'utf8')

    const reopened = new StudioAccountStore({ dir })
    await reopened.ready()
    expect((await reopened.getSession('guest')).tools).toHaveLength(0)
    expect((await reopened.getSession('k')).tools.some(entry => entry.id === 'guest-legacy')).toBe(true)

    await reopened.saveTool('guest', makeTool('guest-new', '新游客工具'))
    const reopenedAgain = new StudioAccountStore({ dir })
    await reopenedAgain.ready()
    expect((await reopenedAgain.getSession('guest')).tools.map(entry => entry.id))
      .toEqual(['guest-new'])
  })
})
