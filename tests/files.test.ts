import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { FileStore } from '../src/host/files/store.js'

let dir: string
let ids: number

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'trade-flow-files-'))
  ids = 0
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

function makeStore(maxBytes = 1024): FileStore {
  return new FileStore({
    dir,
    idFactory: () => `f-${++ids}`,
    maxBytes,
    now: () => new Date('2026-12-06T00:00:00.000Z'),
  })
}

describe('FileStore', () => {
  it('writes and reads an attachment', async () => {
    const store = makeStore()
    const file = await store.write({
      name: '报价单.pdf',
      mime: 'application/pdf',
      data: Buffer.from('hello pdf'),
    })
    expect(file).toEqual({
      id: 'f-1',
      name: '报价单.pdf',
      mime: 'application/pdf',
      size: 9,
    })
    const read = await store.read('f-1')
    expect(read.file).toEqual(file)
    expect(read.data.toString('utf8')).toBe('hello pdf')

    const meta = JSON.parse(await readFile(join(dir, 'f-1.json'), 'utf8')) as {
      formatVersion: number
      file: { id: string; createdAt: string }
    }
    expect(meta.formatVersion).toBe(1)
    expect(meta.file.id).toBe('f-1')
  })

  it('rejects unsupported types, empty data, oversize data, and bad names', async () => {
    const store = makeStore(5)
    await expect(store.write({
      name: 'x.html', mime: 'text/html', data: Buffer.from('x'),
    })).rejects.toMatchObject({ code: 'unsupported-file-type' })
    await expect(store.write({
      name: 'x.txt', mime: 'text/plain', data: Buffer.alloc(0),
    })).rejects.toMatchObject({ code: 'invalid-file' })
    await expect(store.write({
      name: 'x.txt', mime: 'text/plain', data: Buffer.from('123456'),
    })).rejects.toMatchObject({ code: 'file-too-large' })
    await expect(store.write({
      name: '   ', mime: 'text/plain', data: Buffer.from('x'),
    })).rejects.toMatchObject({ code: 'invalid-file' })
    await expect(store.write({
      name: 'bad\nname.txt', mime: 'text/plain', data: Buffer.from('x'),
    })).rejects.toMatchObject({ code: 'invalid-file' })
  })

  it('returns not-found for missing or invalid ids', async () => {
    const store = makeStore()
    await expect(store.read('f-404')).rejects.toMatchObject({ code: 'not-found' })
    await expect(store.read('../x')).rejects.toMatchObject({ code: 'not-found' })
  })

  it('detects metadata/content mismatch', async () => {
    const store = makeStore()
    await store.write({ name: 'x.txt', mime: 'text/plain', data: Buffer.from('abcd') })
    await writeFile(join(dir, 'f-1.bin'), Buffer.from('x'))
    await expect(store.read('f-1')).rejects.toMatchObject({ code: 'invalid-file' })
  })
})
