export type DatasetColumnType = 'string' | 'number' | 'boolean' | 'json'

export interface DatasetColumn {
  readonly key: string
  readonly label: string
  readonly type: DatasetColumnType
}

export interface DatasetMeta {
  readonly id: string
  readonly accountId?: string
  readonly name: string
  readonly format: 'csv' | 'json'
  readonly columns: readonly DatasetColumn[]
  readonly rowCount: number
  readonly preview: readonly Record<string, unknown>[]
  readonly source: string
  readonly truncated: boolean
  readonly sizeBytes: number
  readonly createdAt: string
}

export interface FileMeta {
  readonly id: string
  readonly accountId?: string
  readonly name: string
  readonly size: number
  readonly mime: string
  readonly createdAt: string
}

export interface ArtifactMeta {
  readonly name: string
  readonly runId: string
  readonly size: number
  readonly mime: string
  readonly createdAt: string
}

export interface StudioFileValue {
  readonly fileId: string
  readonly fileName: string
  readonly size: number
}

export function isDatasetMeta(value: unknown): value is DatasetMeta {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return typeof record.id === 'string'
    && typeof record.name === 'string'
    && Array.isArray(record.columns)
    && Array.isArray(record.preview)
    && typeof record.rowCount === 'number'
}
