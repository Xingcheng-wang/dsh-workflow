import {
  DISCOVER_ROUTE,
  FILES_ROUTE,
  IMPORT_ROUTE,
  PROCESSES_ROUTE,
  processBindingsRoute,
  processPresetsRoute,
  processRoute,
  processRunsRoute,
  runActionRoute,
  runRecordsRoute,
  runRoute,
  runStepInputRoute,
  TRACKING_QUERY_ROUTE,
  TRACKING_STATUS_ROUTE,
} from '../../shared/routes'
import {
  attachmentMime,
  MAX_ATTACHMENT_BYTES,
} from '../../shared/presets'
import type {
  ApiErrorBody,
  CapabilityBinding,
  DiscoverRequest,
  DiscoveryResponse,
  DiscoveryResult,
  ExportDocument,
  FileUploadResponse,
  Lane,
  PresetId,
  ProcessEdge,
  ProcessListResponse,
  ProcessPresetMap,
  ProcessRecord,
  ProcessResponse,
  RecordFile,
  RunListResponse,
  RunResponse,
  RunSummary,
  RunView,
  StepNode,
} from '../../shared/types'
import type {
  TrackingQuery,
  TrackingQueryResponse,
} from '../../shared/tracking'

export interface ApiErrorOptions {
  current?: ProcessRecord
  message?: string
  details?: readonly string[]
}

/** One failed API call. `status` is 0 when the request never reached the Host. */
export class ApiError extends Error {
  readonly current?: ProcessRecord
  readonly details?: readonly string[]

  constructor(
    readonly code: string,
    readonly status: number,
    options: ApiErrorOptions = {},
  ) {
    super(options.message ?? code)
    this.name = 'ApiError'
    this.current = options.current
    this.details = options.details
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
  signal?: AbortSignal
}

async function request<T>(route: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { accept: 'application/json' }
  if (options.body !== undefined) headers['content-type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(route, {
      method: options.method ?? 'GET',
      credentials: 'same-origin',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError('network', 0, { message: '无法连接本地服务' })
  }

  if (!response.ok) {
    let body: ApiErrorBody | undefined
    try {
      body = await response.json() as ApiErrorBody
    } catch {
      // The envelope may be absent on a proxy error.
    }
    const code = typeof body?.error === 'string' ? body.error : 'request-failed'
    throw new ApiError(code, response.status, {
      current: body?.current,
      message: body?.message,
      details: body?.details,
    })
  }

  if (response.status === 204) return undefined as T
  return await response.json() as T
}

export async function listProcesses(signal?: AbortSignal): Promise<ProcessRecord[]> {
  const body = await request<ProcessListResponse>(PROCESSES_ROUTE, { signal })
  return [...body.processes]
}

export async function readProcess(
  id: string,
  signal?: AbortSignal,
): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(processRoute(id), { signal })
  return body.process
}

export interface CreateProcessInput {
  readonly name: string
  readonly description?: string
}

export async function createProcess(input: CreateProcessInput): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(PROCESSES_ROUTE, {
    method: 'POST',
    body: input,
  })
  return body.process
}

export interface UpdateProcessInput {
  readonly revision: number
  readonly name?: string
  readonly description?: string
  readonly lane?: Lane
  readonly nodes?: readonly StepNode[]
  readonly edges?: readonly ProcessEdge[]
}

export async function updateProcess(
  id: string,
  input: UpdateProcessInput,
): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(processRoute(id), {
    method: 'PATCH',
    body: input,
  })
  return body.process
}

export interface PublishResult {
  readonly process: ProcessRecord
  readonly warnings: readonly string[]
}

export async function publishProcess(
  id: string,
  revision: number,
): Promise<PublishResult> {
  const body = await request<ProcessResponse>(`${processRoute(id)}/publish`, {
    method: 'POST',
    body: { revision },
  })
  return { process: body.process, warnings: body.warnings ?? [] }
}

export async function continueEditing(
  id: string,
  revision: number,
): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(`${processRoute(id)}/edit`, {
    method: 'POST',
    body: { revision },
  })
  return body.process
}

export async function pinProcess(id: string, pinned: boolean): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(`${processRoute(id)}/pin`, {
    method: 'POST',
    body: { pinned },
  })
  return body.process
}

export async function importProcess(document: ExportDocument): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(IMPORT_ROUTE, {
    method: 'POST',
    body: document,
  })
  return body.process
}

export async function setProcessPresets(
  id: string,
  presets: ProcessPresetMap,
): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(processPresetsRoute(id), {
    method: 'POST',
    body: { presets },
  })
  return body.process
}

export interface TrackingStatus {
  readonly provider: string
  readonly configured: boolean
}

export async function readTrackingStatus(signal?: AbortSignal): Promise<TrackingStatus> {
  return await request<TrackingStatus>(TRACKING_STATUS_ROUTE, { signal })
}

export async function queryTracking(
  query: TrackingQuery,
  signal?: AbortSignal,
): Promise<TrackingQueryResponse> {
  return await request<TrackingQueryResponse>(TRACKING_QUERY_ROUTE, {
    method: 'POST',
    body: query,
    signal,
  })
}

export async function discoverCapabilities(
  input: DiscoverRequest,
  signal?: AbortSignal,
): Promise<DiscoveryResult> {
  const body = await request<DiscoveryResponse>(DISCOVER_ROUTE, {
    method: 'POST',
    body: input,
    signal,
  })
  return body.discovery
}

export async function setProcessBinding(
  id: string,
  stepId: string,
  binding: CapabilityBinding | null,
): Promise<ProcessRecord> {
  const body = await request<ProcessResponse>(processBindingsRoute(id), {
    method: 'POST',
    body: { stepId, binding },
  })
  return body.process
}

export interface AddRunRecordInput {
  readonly stepId: string
  readonly presetId: PresetId
  readonly payload: Record<string, unknown>
  readonly files?: readonly RecordFile[]
}

export async function addRunRecord(
  runId: string,
  input: AddRunRecordInput,
): Promise<RunView> {
  const body = await request<RunResponse>(runRecordsRoute(runId), {
    method: 'POST',
    body: input,
  })
  return body.run
}

function readBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const value = String(reader.result ?? '')
      const comma = value.indexOf(',')
      resolve(comma >= 0 ? value.slice(comma + 1) : '')
    }
    reader.onerror = () => reject(new ApiError('invalid-file', 0, {
      message: '无法读取附件',
    }))
    reader.readAsDataURL(file)
  })
}

export async function uploadFile(file: File): Promise<RecordFile> {
  if (file.size > MAX_ATTACHMENT_BYTES) {
    throw new ApiError('file-too-large', 0, {
      message: '附件不能超过 5 MB',
    })
  }
  const mime = attachmentMime(file.name, file.type)
  if (mime === undefined) {
    throw new ApiError('unsupported-file-type', 0, {
      message: '不支持这种附件类型',
    })
  }
  const dataBase64 = await readBase64(file)
  const body = await request<FileUploadResponse>(FILES_ROUTE, {
    method: 'POST',
    body: { name: file.name, mime, dataBase64 },
  })
  return body.file
}

export async function listRuns(
  processId: string,
  signal?: AbortSignal,
): Promise<RunSummary[]> {
  const body = await request<RunListResponse>(processRunsRoute(processId), { signal })
  return [...body.runs]
}

export async function readRun(
  runId: string,
  signal?: AbortSignal,
): Promise<RunView> {
  const body = await request<RunResponse>(runRoute(runId), { signal })
  return body.run
}

export async function startRun(processId: string): Promise<RunView> {
  const body = await request<RunResponse>(processRunsRoute(processId), {
    method: 'POST',
    body: {},
  })
  return body.run
}

export async function pauseRun(runId: string): Promise<RunView> {
  const body = await request<RunResponse>(runActionRoute(runId, 'pause'), {
    method: 'POST',
    body: {},
  })
  return body.run
}

export async function resumeRun(runId: string): Promise<RunView> {
  const body = await request<RunResponse>(runActionRoute(runId, 'resume'), {
    method: 'POST',
    body: {},
  })
  return body.run
}

export async function cancelRun(runId: string): Promise<RunView> {
  const body = await request<RunResponse>(runActionRoute(runId, 'cancel'), {
    method: 'POST',
    body: {},
  })
  return body.run
}

export async function submitRunInput(
  runId: string,
  stepId: string,
  input: Record<string, unknown>,
): Promise<RunView> {
  const body = await request<RunResponse>(runStepInputRoute(runId, stepId), {
    method: 'POST',
    body: { input },
  })
  return body.run
}
