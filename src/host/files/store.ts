import { randomUUID } from 'node:crypto'
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { withFileLock, writeFileAtomic } from '@deepseek-ai/dsh-atomic-write'
import {
  ATTACHMENT_MIME_TYPES,
  MAX_ATTACHMENT_BYTES,
} from '../../shared/presets.js'
import type { RecordFile } from '../../shared/types.js'

export const MAX_FILE_BYTES = MAX_ATTACHMENT_BYTES
const MAX_FILE_NAME = 200
const LOCK_WAIT_MS = 5_000
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/
const FILE_FORMAT_VERSION = 1
const METADATA_KEYS = ['formatVersion', 'file'] as const
const RECORD_KEYS = ['id', 'name', 'mime', 'size', 'createdAt'] as const

export type FileErrorCode =
  | 'invalid-file'
  | 'file-too-large'
  | 'unsupported-file-type'
  | 'not-found'
  | 'unavailable'

export class FileError extends Error {
  constructor(
    readonly code: FileErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'FileError'
  }
}

type AllowedMime = (typeof ATTACHMENT_MIME_TYPES)[number]

interface StoredFile {
  readonly id: string
  readonly name: string
  readonly mime: AllowedMime
  readonly size: number
  readonly createdAt: string
}

interface FileStoreOptions {
  dir: string
  now?: () => Date
  idFactory?: () => string
  maxBytes?: number
  log?: (error: unknown) => void
}

export interface FileBytes {
  readonly file: RecordFile
  readonly data: Buffer
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const allowed = new Set(keys)
  return Object.keys(value).every(key => allowed.has(key))
}

function normalizeName(value: unknown): string {
  if (typeof value !== 'string') throw new FileError('invalid-file', '文件名必须是字符串')
  const name = value.trim()
  if (name.length < 1 || name.length > MAX_FILE_NAME) {
    throw new FileError('invalid-file', `文件名必须为 1-${MAX_FILE_NAME} 个字符`)
  }
  if (/[\u0000-\u001f\u007f]/.test(name)) {
    throw new FileError('invalid-file', '文件名包含不允许的控制字符')
  }
  return name
}

function normalizeMime(value: unknown): AllowedMime {
  if (typeof value !== 'string'
    || !(ATTACHMENT_MIME_TYPES as readonly string[]).includes(value)) {
    throw new FileError('unsupported-file-type', '不支持这种附件类型')
  }
  return value as AllowedMime
}

function assertStored(value: unknown): asserts value is StoredFile {
  if (!isRecord(value) || !hasOnlyKeys(value, RECORD_KEYS)) {
    throw new FileError('invalid-file', '附件元数据无效')
  }
  if (typeof value.id !== 'string' || !ID_PATTERN.test(value.id)) {
    throw new FileError('invalid-file', '附件 id 无效')
  }
  if (typeof value.name !== 'string'
    || value.name.trim().length < 1
    || value.name.length > MAX_FILE_NAME
    || /[\u0000-\u001f\u007f]/.test(value.name)) {
    throw new FileError('invalid-file', '附件名称无效')
  }
  normalizeMime(value.mime)
  if (typeof value.size !== 'number'
    || !Number.isInteger(value.size)
    || value.size < 0) {
    throw new FileError('invalid-file', '附件大小无效')
  }
  if (typeof value.createdAt !== 'string' || Number.isNaN(Date.parse(value.createdAt))) {
    throw new FileError('invalid-file', '附件时间无效')
  }
}

export class FileStore {
  private readonly dir: string
  private readonly clock: () => Date
  private readonly idFactory: () => string
  private readonly maxBytes: number
  private readonly log?: (error: unknown) => void

  constructor(options: FileStoreOptions) {
    this.dir = options.dir
    this.clock = options.now ?? (() => new Date())
    this.idFactory = options.idFactory ?? (() => randomUUID())
    this.maxBytes = options.maxBytes ?? MAX_FILE_BYTES
    this.log = options.log
  }

  get maxFileBytes(): number {
    return this.maxBytes
  }

  async ready(): Promise<void> {
    try {
      await mkdir(this.dir, { recursive: true, mode: 0o700 })
    } catch (error) {
      this.log?.(error)
      throw new FileError('unavailable', '附件存储不可用')
    }
  }

  async write(input: { name: unknown; mime: unknown; data: Buffer }): Promise<RecordFile> {
    if (!Buffer.isBuffer(input.data)) {
      throw new FileError('invalid-file', '附件内容无效')
    }
    if (input.data.byteLength > this.maxBytes) {
      throw new FileError('file-too-large', `附件不能超过 ${this.maxBytes} 字节`)
    }
    if (input.data.byteLength === 0) {
      throw new FileError('invalid-file', '附件不能为空')
    }
    const name = normalizeName(input.name)
    const mime = normalizeMime(input.mime)
    const id = this.idFactory()
    if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
      throw new FileError('invalid-file', '附件 id 无效')
    }
    const file: StoredFile = {
      id,
      name,
      mime,
      size: input.data.byteLength,
      createdAt: this.clock().toISOString(),
    }
    await this.ready()
    const metaPath = this.metaPath(id)
    const binPath = this.binPath(id)
    await withFileLock(metaPath, async () => {
      await writeFileAtomic(binPath, input.data, { mode: 0o600, dirMode: 0o700 })
      await writeFileAtomic(
        metaPath,
        `${JSON.stringify({ formatVersion: FILE_FORMAT_VERSION, file }, undefined, 2)}\n`,
        { mode: 0o600, dirMode: 0o700 },
      )
    }, { waitMs: LOCK_WAIT_MS })
    return { id, name, mime, size: file.size }
  }

  async read(id: string): Promise<FileBytes> {
    if (!ID_PATTERN.test(id)) throw new FileError('not-found', '附件不存在')
    let metaText: string
    let data: Buffer
    try {
      metaText = await readFile(this.metaPath(id), 'utf8')
      data = await readFile(this.binPath(id))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new FileError('not-found', '附件不存在')
      }
      throw error
    }
    let value: unknown
    try {
      value = JSON.parse(metaText)
    } catch {
      throw new FileError('invalid-file', '附件元数据损坏')
    }
    if (!isRecord(value)
      || !hasOnlyKeys(value, METADATA_KEYS)
      || value.formatVersion !== FILE_FORMAT_VERSION
      || !('file' in value)) {
      throw new FileError('invalid-file', '附件元数据格式不支持')
    }
    assertStored(value.file)
    if (value.file.id !== id || value.file.size !== data.byteLength) {
      throw new FileError('invalid-file', '附件元数据与内容不一致')
    }
    return {
      file: {
        id: value.file.id,
        name: value.file.name,
        mime: value.file.mime,
        size: value.file.size,
      },
      data,
    }
  }

  private metaPath(id: string): string {
    return join(this.dir, `${id}.json`)
  }

  private binPath(id: string): string {
    return join(this.dir, `${id}.bin`)
  }
}
