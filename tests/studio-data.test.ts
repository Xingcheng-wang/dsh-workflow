import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { StudioDataStore, parseTabularText } from '../src/host/studio/data.js'

const dirs: string[] = []

afterEach(async () => {
  for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true })
})

describe('studio data', () => {
  it('parses quoted CSV and JSON rows', () => {
    const csv = 'customer,note,amount\n"C001","上海, 釜山",120\nC002,"line\nbreak",80\n'
    const parsed = parseTabularText(csv, {
      format: 'csv',
      delimiter: ',',
      hasHeader: true,
      maxRows: 100,
    })
    expect(parsed.rows).toHaveLength(2)
    expect(parsed.rows[0]?.customer).toBe('C001')
    expect(parsed.rows[0]?.note).toBe('上海, 釜山')
    expect(parsed.rows[1]?.note).toBe('line\nbreak')

    const json = parseTabularText(JSON.stringify([{ customer: 'C003', amount: 40 }]), {
      format: 'json',
      delimiter: ',',
      hasHeader: true,
      maxRows: 100,
    })
    expect(json.rows[0]?.customer).toBe('C003')
  })

  it('creates, lists and reads a dataset with preview and artifacts', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'studio-data-'))
    dirs.push(dir)
    const store = new StudioDataStore({ dir })
    await store.ready()
    const dataset = await store.createDataset({
      name: 'customers.csv',
      format: 'csv',
      source: 'file:customers.csv',
      truncated: false,
      rows: [
        { code: 'C001', name: 'HANJIN', amount: 12 },
        { code: 'C002', name: 'SINOKOR', amount: 8 },
      ],
    })
    expect(dataset.name).toBe('customers')
    expect(dataset.rowCount).toBe(2)
    expect(dataset.preview).toHaveLength(2)
    expect(dataset.columns.find(column => column.key === 'amount')?.type).toBe('number')
    const listed = await store.listDatasets()
    expect(listed[0]?.id).toBe(dataset.id)
    const rows = await store.readDatasetRows(dataset.id)
    expect(rows[1]?.name).toBe('SINOKOR')

    const artifact = await store.writeArtifact('run-test', 'out.csv', 'a,b\n1,2\n', 'text/csv')
    const content = await store.readArtifact('run-test', artifact.name)
    expect(content?.content.toString('utf8')).toContain('1,2')
  })

  it('stores uploaded files by id', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'studio-files-'))
    dirs.push(dir)
    const store = new StudioDataStore({ dir })
    const file = await store.saveFile('quote.csv', Buffer.from('a,b\n1,2\n'), 'text/csv')
    const stored = await store.getFile(file.id)
    expect(stored?.meta.name).toBe('quote.csv')
    expect(stored?.content.toString('utf8')).toContain('1,2')
  })

  it('scopes datasets and uploaded files by account', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'studio-scoped-data-'))
    dirs.push(dir)
    const store = new StudioDataStore({ dir })
    const datasetInput = {
      name: 'quotes',
      format: 'json' as const,
      source: 'test',
      truncated: false,
      rows: [{ forwarder: 'HANJIN', freight: 100 }],
    }
    const kData = await store.createDataset(datasetInput, 'k')
    const guestData = await store.createDataset(datasetInput, 'guest')
    expect((await store.listDatasets('k')).map(entry => entry.id)).toEqual([kData.id])
    expect((await store.listDatasets('guest')).map(entry => entry.id)).toEqual([guestData.id])
    expect(await store.getDataset(kData.id, 'guest')).toBeUndefined()
    await expect(store.readDatasetRows(kData.id, 'guest')).rejects.toThrow('dataset not found')

    const guestFile = await store.saveFile('guest.csv', Buffer.from('a\n1\n'), 'text/csv', 'guest')
    expect(await store.getFile(guestFile.id, 'k')).toBeUndefined()
    expect((await store.getFile(guestFile.id, 'guest'))?.meta.accountId).toBe('guest')
  })
})
