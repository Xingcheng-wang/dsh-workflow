import {
  STUDIO_ACCOUNT_DELETE_ROUTE,
  STUDIO_ACCOUNT_LOGIN_ROUTE,
  STUDIO_ACCOUNT_LOGOUT_ROUTE,
  STUDIO_ACCOUNT_PASSWORD_ROUTE,
  STUDIO_ACCOUNT_REGISTER_ROUTE,
  STUDIO_ACCOUNT_ROUTE,
  STUDIO_ACCOUNT_TOOLS_ROUTE,
  STUDIO_BOOTSTRAP_ROUTE,
  STUDIO_DATASETS_ROUTE,
  STUDIO_EVENTS_ROUTE,
  STUDIO_FILES_ROUTE,
  STUDIO_MODELS_ROUTE,
  STUDIO_RUNS_ROUTE,
  STUDIO_TASKS_ROUTE,
  STUDIO_WORKFLOWS_ROUTE,
  studioAccountToolRoute,
  studioDatasetRowsRoute,
  studioRunCancelRoute,
  studioRunRoute,
  studioTaskDecisionRoute,
  studioWaitReceiveRoute,
  studioWorkflowPublishRoute,
  studioWorkflowRoute,
  studioWorkflowRunsRoute,
} from '../../shared/routes'
import type { StudioModelCatalog } from '../../shared/studio-agent'
import type { DatasetMeta, FileMeta } from '../../shared/studio-data'
import type {
  StudioAccountSession,
  StudioAccountToolResponse,
} from '../../shared/studio-account'
import type {
  CustomToolDefinition,
  StudioBootstrap,
  StudioEdge,
  StudioErrorBody,
  StudioNode,
  StudioRun,
  StudioRunSummary,
  StudioTask,
  StudioTaskDecision,
  StudioTaskInboxItem,
  StudioWait,
  StudioWorkflow,
  WorkflowConfigEntry,
} from '../../shared/studio'

export class StudioApiError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message?: string,
    readonly details?: readonly string[],
    readonly current?: StudioWorkflow,
  ) {
    super(message ?? code)
    this.name = 'StudioApiError'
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
    throw new StudioApiError('network', 0, '无法连接本地工作流服务')
  }
  if (response.status === 204) return undefined as T
  let body: unknown
  try {
    body = await response.json()
  } catch {
    body = undefined
  }
  if (!response.ok) {
    const envelope = typeof body === 'object' && body !== null
      ? body as StudioErrorBody
      : undefined
    throw new StudioApiError(
      typeof envelope?.error === 'string' ? envelope.error : 'request-failed',
      response.status,
      typeof envelope?.message === 'string' ? envelope.message : undefined,
      envelope?.details,
      envelope?.current,
    )
  }
  return body as T
}

export async function fetchStudioBootstrap(signal?: AbortSignal): Promise<StudioBootstrap> {
  return request<StudioBootstrap>(STUDIO_BOOTSTRAP_ROUTE, { signal })
}

export async function fetchStudioModels(signal?: AbortSignal): Promise<StudioModelCatalog> {
  const body = await request<{ catalog: StudioModelCatalog }>(STUDIO_MODELS_ROUTE, { signal })
  return body.catalog
}

export async function fetchStudioAccount(signal?: AbortSignal): Promise<StudioAccountSession> {
  return request<StudioAccountSession>(STUDIO_ACCOUNT_ROUTE, { signal })
}

export async function loginStudioAccount(
  name: string,
  password: string,
): Promise<StudioAccountSession> {
  return request<StudioAccountSession>(STUDIO_ACCOUNT_LOGIN_ROUTE, {
    method: 'POST',
    body: { name, password },
  })
}

export async function registerStudioAccount(
  name: string,
  password: string,
): Promise<StudioAccountSession> {
  return request<StudioAccountSession>(STUDIO_ACCOUNT_REGISTER_ROUTE, {
    method: 'POST',
    body: { name, password },
  })
}

export async function logoutStudioAccount(): Promise<StudioAccountSession> {
  return request<StudioAccountSession>(STUDIO_ACCOUNT_LOGOUT_ROUTE, {
    method: 'POST',
    body: {},
  })
}

export async function changeStudioAccountPassword(
  accountId: string,
  currentPassword: string,
  newPassword: string,
): Promise<StudioAccountSession> {
  return request<StudioAccountSession>(STUDIO_ACCOUNT_PASSWORD_ROUTE, {
    method: 'POST',
    body: { accountId, currentPassword, newPassword },
  })
}

export async function deleteStudioAccount(
  accountId: string,
  password: string,
): Promise<StudioAccountSession> {
  return request<StudioAccountSession>(STUDIO_ACCOUNT_DELETE_ROUTE, {
    method: 'POST',
    body: { accountId, password },
  })
}

export async function saveStudioAccountTool(
  accountId: string,
  tool: CustomToolDefinition,
): Promise<CustomToolDefinition> {
  const body = await request<StudioAccountToolResponse>(STUDIO_ACCOUNT_TOOLS_ROUTE, {
    method: 'POST',
    body: { accountId, tool },
  })
  return body.tool
}

export async function deleteStudioAccountTool(
  accountId: string,
  toolId: string,
): Promise<void> {
  await request<void>(`${studioAccountToolRoute(toolId)}?accountId=${encodeURIComponent(accountId)}`, {
    method: 'DELETE',
  })
}

export async function fetchStudioWorkflows(signal?: AbortSignal): Promise<StudioWorkflow[]> {
  const body = await request<{ workflows: StudioWorkflow[] }>(STUDIO_WORKFLOWS_ROUTE, { signal })
  return body.workflows
}

export async function createStudioWorkflow(
  name: string,
  description = '',
): Promise<StudioWorkflow> {
  const body = await request<{ workflow: StudioWorkflow }>(STUDIO_WORKFLOWS_ROUTE, {
    method: 'POST',
    body: { name, description },
  })
  return body.workflow
}

export async function saveStudioWorkflow(
  id: string,
  input: {
    revision: number
    name?: string
    description?: string
    nodes?: readonly StudioNode[]
    edges?: readonly StudioEdge[]
    tools?: readonly CustomToolDefinition[]
    config?: readonly WorkflowConfigEntry[]
  },
): Promise<StudioWorkflow> {
  const body = await request<{ workflow: StudioWorkflow }>(studioWorkflowRoute(id), {
    method: 'PATCH',
    body: input,
  })
  return body.workflow
}

export async function publishStudioWorkflow(
  id: string,
  revision: number,
): Promise<StudioWorkflow> {
  const body = await request<{ workflow: StudioWorkflow }>(studioWorkflowPublishRoute(id), {
    method: 'POST',
    body: { revision },
  })
  return body.workflow
}

export async function deleteStudioWorkflow(id: string): Promise<void> {
  await request<void>(studioWorkflowRoute(id), { method: 'DELETE' })
}

export async function startStudioRun(
  workflowId: string,
  options: { triggerNodeId?: string; payload?: Record<string, unknown> } = {},
): Promise<StudioRun> {
  const body = await request<{ run: StudioRun }>(studioWorkflowRunsRoute(workflowId), {
    method: 'POST',
    body: options,
  })
  return body.run
}

export async function fetchStudioRun(id: string, signal?: AbortSignal): Promise<StudioRun> {
  const body = await request<{ run: StudioRun }>(studioRunRoute(id), { signal })
  return body.run
}

export async function fetchStudioRuns(signal?: AbortSignal): Promise<StudioRunSummary[]> {
  const body = await request<{ runs: StudioRunSummary[] }>(STUDIO_RUNS_ROUTE, { signal })
  return body.runs
}

export async function cancelStudioRun(id: string): Promise<StudioRun> {
  const body = await request<{ run: StudioRun }>(studioRunCancelRoute(id), {
    method: 'POST',
    body: {},
  })
  return body.run
}

export async function fetchStudioTasks(signal?: AbortSignal): Promise<StudioTaskInboxItem[]> {
  const body = await request<{ tasks: StudioTaskInboxItem[] }>(STUDIO_TASKS_ROUTE, { signal })
  return body.tasks
}

export async function decideStudioTask(
  runId: string,
  taskId: string,
  decision: StudioTaskDecision,
  values: Record<string, unknown>,
  note: string,
): Promise<StudioTask> {
  const body = await request<{ task: StudioTask }>(studioTaskDecisionRoute(runId, taskId), {
    method: 'POST',
    body: { decision, values, note },
  })
  return body.task
}

export async function receiveStudioWait(
  runId: string,
  nodeId: string,
  payload: Record<string, unknown>,
  simulated = true,
): Promise<StudioWait> {
  const body = await request<{ wait: StudioWait }>(studioWaitReceiveRoute(runId, nodeId), {
    method: 'POST',
    body: { payload, simulated },
  })
  return body.wait
}

export async function raiseStudioEvent(
  eventKey: string,
  payload: Record<string, unknown> = {},
): Promise<StudioRun[]> {
  const body = await request<{ runs: StudioRun[] }>(STUDIO_EVENTS_ROUTE, {
    method: 'POST',
    body: { eventKey, payload },
  })
  return body.runs
}


export async function uploadStudioFile(file: File): Promise<FileMeta> {
  let response: Response
  try {
    response = await fetch(`${STUDIO_FILES_ROUTE}?name=${encodeURIComponent(file.name)}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': file.type || 'application/octet-stream' },
      body: file,
    })
  } catch {
    throw new StudioApiError('network', 0, '文件上传失败：无法连接本地服务')
  }
  if (!response.ok) {
    let body: unknown
    try {
      body = await response.json()
    } catch {
      body = undefined
    }
    const envelope = typeof body === 'object' && body !== null ? body as StudioErrorBody : undefined
    throw new StudioApiError(
      typeof envelope?.error === 'string' ? envelope.error : 'upload-failed',
      response.status,
      typeof envelope?.message === 'string' ? envelope.message : '文件上传失败',
    )
  }
  const body = await response.json() as { file: FileMeta }
  return body.file
}

export async function listStudioDatasets(): Promise<DatasetMeta[]> {
  const body = await request<{ datasets: DatasetMeta[] }>(STUDIO_DATASETS_ROUTE)
  return body.datasets
}

export async function fetchStudioDatasetRows(
  id: string,
  limit = 200,
): Promise<{ dataset: DatasetMeta; rows: Record<string, unknown>[] }> {
  return request<{ dataset: DatasetMeta; rows: Record<string, unknown>[] }>(
    `${studioDatasetRowsRoute(id)}?limit=${limit}`,
  )
}
