import {
  STUDIO_MAX_TOOL_DESCRIPTION,
  STUDIO_MAX_TOOL_NAME,
  STUDIO_MAX_TOOL_PARAMS,
  STUDIO_MAX_TOOLS,
  TOOL_HANDLERS,
  isRecord,
  parseFormFields,
  type CustomToolDefinition,
  type CustomToolHandler,
  type FieldDefinition,
  type FormFieldDefinition,
  type NodeTypeDefinition,
  type StudioNode,
  type StudioNodePosition,
} from './studio.js'

export const TOOL_ICON_OPTIONS = [
  'zap', 'globe', 'spark', 'search', 'file', 'package', 'ship', 'check',
  'user', 'bolt', 'clock', 'branch', 'play', 'stop',
] as const

export const TOOL_HANDLER_LABELS: Record<CustomToolHandler, string> = {
  log: '记录日志',
  http: 'HTTP 请求',
  agent: 'Agent 任务',
}

const TOOL_ID = /^[A-Za-z0-9_-]{1,64}$/
const PARAM_KEY = /^[A-Za-z0-9_.-]{1,60}$/
const METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])

type ParseResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly errors: readonly string[] }

function clip(value: unknown, max: number): string {
  return typeof value === 'string' ? value.slice(0, max) : ''
}

export function normalizeCustomTool(value: unknown): ParseResult<CustomToolDefinition> {
  if (!isRecord(value)) return { ok: false, errors: ['工具必须是对象'] }
  const errors: string[] = []
  const id = typeof value.id === 'string' ? value.id : ''
  if (!TOOL_ID.test(id)) errors.push('工具 ID 无效')
  const name = typeof value.name === 'string' ? value.name.trim() : ''
  if (name.length < 1 || name.length > STUDIO_MAX_TOOL_NAME) {
    errors.push(`工具名称需要 1-${STUDIO_MAX_TOOL_NAME} 个字符`)
  }
  const description = clip(value.description, STUDIO_MAX_TOOL_DESCRIPTION)
  const icon = typeof value.icon === 'string' && value.icon !== '' ? value.icon.slice(0, 40) : 'zap'
  const handler = TOOL_HANDLERS.includes(value.handler as CustomToolHandler)
    ? value.handler as CustomToolHandler
    : undefined
  if (handler === undefined) errors.push('未知的工具执行方式')
  const parameters = parseFormFields(value.parameters).slice(0, STUDIO_MAX_TOOL_PARAMS)
  const keys = new Set<string>()
  for (const parameter of parameters) {
    if (!PARAM_KEY.test(parameter.key)) {
      errors.push(`参数键无效：${parameter.key}`)
    }
    if (keys.has(parameter.key)) errors.push(`参数键重复：${parameter.key}`)
    keys.add(parameter.key)
  }
  const method = typeof value.method === 'string' && METHODS.has(value.method)
    ? value.method as CustomToolDefinition['method']
    : 'POST'
  const version = Number(value.version)
  const createdAt = typeof value.createdAt === 'string' && !Number.isNaN(Date.parse(value.createdAt))
    ? value.createdAt
    : new Date(0).toISOString()
  const updatedAt = typeof value.updatedAt === 'string' && !Number.isNaN(Date.parse(value.updatedAt))
    ? value.updatedAt
    : createdAt
  if (errors.length > 0 || handler === undefined) return { ok: false, errors }
  return {
    ok: true,
    value: {
      id,
      name,
      description,
      icon,
      handler,
      parameters,
      messageTemplate: clip(value.messageTemplate, 20_000),
      promptTemplate: clip(value.promptTemplate, 20_000),
      method,
      urlTemplate: clip(value.urlTemplate, 2_000),
      bodyTemplate: clip(value.bodyTemplate, 20_000),
      dryRun: value.dryRun !== false,
      ...(value.trade === true ? { trade: true } : {}),
      ...(value.builtin === true ? { builtin: true } : {}),
      version: Number.isInteger(version) && version > 0 ? version : 1,
      createdAt,
      updatedAt,
    },
  }
}

export function normalizeCustomTools(value: unknown): ParseResult<CustomToolDefinition[]> {
  if (value === undefined) return { ok: true, value: [] }
  if (!Array.isArray(value)) return { ok: false, errors: ['tools 必须是数组'] }
  if (value.length > STUDIO_MAX_TOOLS) {
    return { ok: false, errors: [`工具不能超过 ${STUDIO_MAX_TOOLS} 个`] }
  }
  const tools: CustomToolDefinition[] = []
  const ids = new Set<string>()
  const errors: string[] = []
  for (const entry of value) {
    const parsed = normalizeCustomTool(entry)
    if (!parsed.ok) {
      errors.push(...parsed.errors)
      continue
    }
    if (ids.has(parsed.value.id)) errors.push(`工具 ID 重复：${parsed.value.id}`)
    ids.add(parsed.value.id)
    tools.push(parsed.value)
  }
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: tools }
}

export function toolTypeId(toolId: string): string {
  return `tool.${toolId}`
}

export function isToolTypeId(typeId: string): boolean {
  return typeId.startsWith('tool.')
}

export function toolHandlerLabel(handler: CustomToolHandler): string {
  return TOOL_HANDLER_LABELS[handler]
}

function parameterField(parameter: FormFieldDefinition): FieldDefinition {
  return {
    key: parameter.key,
    label: parameter.label,
    type: parameter.type,
    ...(parameter.required === true ? { required: true } : {}),
    ...(parameter.placeholder === undefined ? {} : { placeholder: parameter.placeholder }),
    ...(parameter.defaultValue === undefined ? {} : { defaultValue: parameter.defaultValue }),
    ...(parameter.options === undefined ? {} : { options: parameter.options }),
  }
}

export function toolNodeType(tool: CustomToolDefinition): NodeTypeDefinition {
  const agent = tool.handler === 'agent'
  return {
    id: toolTypeId(tool.id),
    label: tool.name,
    category: 'action',
    primitive: agent ? 'agent' : 'action',
    mode: `tool:${tool.handler}`,
    icon: tool.icon,
    accent: agent ? 'var(--tf-kind-agent)' : 'var(--tf-kind-auto)',
    description: tool.description.trim() !== ''
      ? tool.description
      : `自定义工具 · ${toolHandlerLabel(tool.handler)}`,
    defaultTitle: tool.name,
    fields: tool.parameters.map(parameterField),
    customTool: true,
    ...(tool.trade === true ? { trade: true } : {}),
  }
}

export function toolFieldDefaults(tool: CustomToolDefinition): Record<string, unknown> {
  const fields: Record<string, unknown> = {}
  for (const parameter of tool.parameters) {
    if (parameter.defaultValue !== undefined && parameter.defaultValue !== '') {
      fields[parameter.key] = parameter.type === 'number'
        ? Number(parameter.defaultValue)
        : parameter.defaultValue
      continue
    }
    if (parameter.type === 'select') {
      fields[parameter.key] = parameter.options?.[0]?.value ?? ''
    } else if (parameter.type === 'number') {
      fields[parameter.key] = 0
    } else {
      fields[parameter.key] = ''
    }
  }
  return fields
}

export function createToolNode(
  tool: CustomToolDefinition,
  id: string,
  position: StudioNodePosition,
): StudioNode {
  return {
    id,
    typeId: toolTypeId(tool.id),
    title: tool.name,
    description: tool.description,
    position: { x: Math.round(position.x), y: Math.round(position.y) },
    fields: toolFieldDefaults(tool),
    tool,
  }
}

function readValue(values: Record<string, unknown>, path: string): unknown {
  let current: unknown = values
  for (const segment of path.split('.')) {
    if (!isRecord(current)) return undefined
    current = current[segment]
  }
  return current
}

export function renderToolTemplate(template: string, values: Record<string, unknown>): string {
  return template.replace(/\{\{\s*([A-Za-z0-9_.-]+)\s*\}\}/g, (_match, key: string) => {
    const value = readValue(values, key)
    if (value === undefined || value === null) return ''
    return typeof value === 'string' ? value : JSON.stringify(value)
  })
}
