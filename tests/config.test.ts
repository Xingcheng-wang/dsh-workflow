import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Config, resolveMapFile, resolveStoreFile } from '../src/host/config.js'

let dir: string

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-config-'))
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe('config', () => {
  it('resolves the default store path under the configured home', () => {
    expect(resolveStoreFile({ dshHome: dir })).toBe(join(dir, 'data', 'trade-flow', 'workbench.json'))
  })

  it('accepts an absolute storeFile and rejects a relative one', () => {
    const file = join(dir, 'custom.json')
    expect(resolveStoreFile({ storeFile: file })).toBe(file)
    expect(() => resolveStoreFile({ storeFile: 'relative.json' })).toThrow(/absolute/)
  })

  it('rejects an empty dshHome', () => {
    expect(() => resolveStoreFile({ dshHome: '' })).toThrow(/must not be empty/)
  })

  it('resolves the bundled map asset and accepts an absolute override', () => {
    expect(resolveMapFile({})).toMatch(/assets[\\/]east-asia\.pmtiles$/)
    const custom = join(dir, 'custom.pmtiles')
    expect(resolveMapFile({ mapFile: custom })).toBe(custom)
    expect(() => resolveMapFile({ mapFile: 'relative.pmtiles' })).toThrow(/absolute/)
  })

  it('fills defaults and rejects out-of-range values', () => {
    const result = Config['~standard'].validate({})
    expect(result).not.toHaveProperty('issues')
    expect((result as { value: { maxBodyBytes: number; heartbeatMs: number } }).value)
      .toMatchObject({ maxBodyBytes: 1048576, heartbeatMs: 15000 })

    const invalid = Config['~standard'].validate({ heartbeatMs: 100 })
    expect(invalid).toHaveProperty('issues')
  })

  it('accepts a nested llm selection', () => {
    const result = Config['~standard'].validate({
      llm: { provider: 'deepseek-official', model: 'deepseek-flash' },
    })
    expect(result).not.toHaveProperty('issues')
    expect((result as { value: { llm: { provider: string; model: string } } }).value.llm)
      .toEqual({ provider: 'deepseek-official', model: 'deepseek-flash' })
  })
})
