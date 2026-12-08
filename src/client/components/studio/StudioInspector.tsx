import { useEffect, useRef, useState, type CSSProperties } from 'react'
import {
  BRANCH_OPERATORS,
  FORM_FIELD_TYPES,
  parseBranches,
  parseFormFields,
  type BranchDefinition,
  type BranchOperator,
  type FieldDefinition,
  type FormFieldDefinition,
  type FormFieldType,
  type StudioNode,
  type StudioRun,
  type StudioRunSummary,
  type StudioWorkflow,
  type WorkflowConfigEntry,
} from '../../../shared/studio'
import {
  CATEGORY_META,
  nodeTypeOf,
  portsForNode,
} from '../../../shared/studio-registry'
import { TOOL_HANDLER_LABELS } from '../../../shared/studio-tools'
import type { StudioModelCatalog, StudioModelChoice } from '../../../shared/studio-agent'
import type { StudioFileValue } from '../../../shared/studio-data'
import { uploadStudioFile } from '../../data/studio-api'
import type { RunnableValidation } from '../../../shared/studio-validate'
import { AgentOutput, readAgentOutput } from './AgentOutput'
import { PanelResizeHandle, usePanelSize } from './PanelResizeHandle'
import { StudioIcon } from './StudioIcon'

interface StudioInspectorProps {
  workflow: StudioWorkflow
  workflows?: readonly StudioWorkflow[]
  modelCatalog?: StudioModelCatalog
  node?: StudioNode
  validation: RunnableValidation
  run?: StudioRun
  activeRun?: StudioRunSummary
  saving: boolean
  onUpdateNode: (patch: { title?: string; description?: string; fields?: Record<string, unknown> }) => void
  onDeleteNode: () => void
  onUpdateWorkflow: (patch: { name?: string; description?: string }) => void
  onUpdateConfig: (config: readonly WorkflowConfigEntry[]) => void
  onDeleteWorkflow: () => void
  onEditTool: (tool: NonNullable<StudioNode['tool']>) => void
  onOpenRun: () => void
  onOpenInbox: () => void
  onClose: () => void
  running: boolean
  onRun: () => void
  onCancelRun: () => void
}

const AGENT_MODEL_KEYS = new Set(['provider', 'model', 'reasoningEffort', 'agentPreset'])

const OPERATOR_LABELS: Record<BranchOperator, string> = {
  equals: '等于',
  not_equals: '不等于',
  contains: '包含',
  gt: '大于',
  gte: '大于等于',
  lt: '小于',
  lte: '小于等于',
  exists: '存在',
}

const STATUS_LABEL: Record<string, string> = {
  running: '运行中',
  'awaiting-human': '等待人工',
  'awaiting-event': '等待事件',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

function normalizeFormFieldType(value: string): FormFieldType {
  return FORM_FIELD_TYPES.includes(value as FormFieldType)
    ? value as FormFieldType
    : 'text'
}

function parseOptions(text: string): { value: string; label: string }[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line !== '')
    .map(line => {
      const index = line.indexOf('=')
      if (index < 0) return { value: line, label: line }
      return {
        value: line.slice(0, index).trim(),
        label: line.slice(index + 1).trim() || line.slice(0, index).trim(),
      }
    })
}

function optionsText(options: readonly { value: string; label: string }[] | undefined): string {
  return (options ?? []).map(option => `${option.value}=${option.label}`).join('\n')
}

export function StudioInspector(props: StudioInspectorProps) {
  const {
    workflow, workflows = [], modelCatalog, node, validation, run, activeRun, saving,
    onUpdateNode, onDeleteNode, onUpdateWorkflow, onUpdateConfig, onDeleteWorkflow, onEditTool,
    onOpenRun, onOpenInbox, onClose, running, onRun, onCancelRun,
  } = props
  const [confirmDeleteNode, setConfirmDeleteNode] = useState(false)
  const [confirmDeleteWorkflow, setConfirmDeleteWorkflow] = useState(false)
  const panel = usePanelSize({
    axis: 'x',
    storageKey: 'inspector-width',
    defaultSize: 326,
    min: 280,
    label: '调节右侧面板宽度',
    controls: 'tf-studio-inspector',
    max: element => {
      const parentWidth = element.parentElement?.clientWidth ?? 1400
      const available = parentWidth <= 1700
        ? parentWidth * 0.92
        : parentWidth - 460
      return Math.max(280, Math.min(620, available))
    },
  })
  const type = node === undefined ? undefined : nodeTypeOf(node)
  const category = type === undefined ? undefined : CATEGORY_META[type.category]

  useEffect(() => {
    setConfirmDeleteNode(false)
  }, [node?.id])

  useEffect(() => {
    setConfirmDeleteWorkflow(false)
  }, [workflow.id])

  useEffect(() => {
    if (!confirmDeleteNode) return
    const timer = setTimeout(() => setConfirmDeleteNode(false), 4_000)
    return () => clearTimeout(timer)
  }, [confirmDeleteNode])

  useEffect(() => {
    if (!confirmDeleteWorkflow) return
    const timer = setTimeout(() => setConfirmDeleteWorkflow(false), 4_000)
    return () => clearTimeout(timer)
  }, [confirmDeleteWorkflow])

  if (node === undefined || type === undefined || category === undefined) {
    const categoryCounts = { source: 0, control: 0, action: 0 }
    for (const entry of workflow.nodes) {
      const entryType = nodeTypeOf(entry)
      if (entryType !== undefined) categoryCounts[entryType.category] += 1
    }
    const runState = activeRun?.status ?? run?.status
    const done = run === undefined
      ? 0
      : Object.values(run.nodes).filter(entry => entry.status === 'succeeded').length
    return (
      <aside
        ref={panel.panelRef}
        id="tf-studio-inspector"
        className="tf-inspector tf-inspector--flow"
        aria-label="流程设置"
        style={panel.style}
      >
        <PanelResizeHandle edge="left" panel={panel} />
        <header className="tf-inspector__head">
          <div className="tf-inspector__eyebrow">Workflow</div>
          <h2>流程设置</h2>
          <span className={`tf-badge tf-badge--${workflow.status}`}>
            {workflow.status === 'published' ? `已发布 v${workflow.publishedVersion ?? workflow.version}` : '草稿'}
          </span>
          <button type="button" className="tf-inspector__close" onClick={onClose} aria-label="关闭流程设置">
            <StudioIcon name="close" size={14} />
          </button>
        </header>

        <div className="tf-inspector__scroll">
          {run !== undefined || activeRun !== undefined ? (
            <section className="tf-run-card">
              <div className="tf-run-card__top">
                <span className={`tf-run-dot tf-run-dot--${runState ?? 'idle'}`} />
                <div>
                  <strong>{runState === undefined ? '暂无运行' : STATUS_LABEL[runState] ?? runState}</strong>
                  <span>{run === undefined ? `${activeRun?.pendingTasks ?? 0} 个待处理任务` : `${done}/${Object.keys(run.nodes).length} 节点完成`}</span>
                </div>
                <button type="button" onClick={onOpenRun}>运行日志</button>
              </div>
              {run !== undefined && run.tasks.some(task => task.status === 'pending') && (
                <button type="button" className="tf-run-card__inbox" onClick={onOpenInbox}>
                  <StudioIcon name="inbox" size={14} />
                  有 {run.tasks.filter(task => task.status === 'pending').length} 个人工任务待处理
                </button>
              )}
            </section>
          ) : (
            <section className="tf-empty-card">
              <StudioIcon name="play" size={18} />
              <div>
                <strong>还没有运行记录</strong>
                <p>保存后可运行当前草稿，观察每个节点的状态。</p>
              </div>
            </section>
          )}

          <section className="tf-inspector__section">
            <div className="tf-inspector__section-head">
              <span>基本信息</span>
              <span className="tf-num">v{workflow.version}</span>
            </div>
            <label className="tf-field">
              <span className="tf-field__label">流程名称</span>
              <input
                className="tf-input"
                value={workflow.name}
                onChange={event => onUpdateWorkflow({ name: event.target.value })}
                maxLength={120}
              />
            </label>
            <label className="tf-field">
              <span className="tf-field__label">流程说明</span>
              <textarea
                className="tf-textarea"
                rows={3}
                value={workflow.description}
                onChange={event => onUpdateWorkflow({ description: event.target.value })}
                maxLength={2000}
                placeholder="这条流程解决什么问题？"
              />
            </label>
          </section>

          <ConfigEditor config={workflow.config} onChange={onUpdateConfig} />

          <section className="tf-inspector__section">
            <div className="tf-inspector__section-head">
              <span>流程概览</span>
              <span className="tf-inspector__saving">{saving ? '保存中…' : '已保存'}</span>
            </div>
            <div className="tf-flow-stats">
              <span><strong className="tf-num">{workflow.nodes.length}</strong>节点</span>
              <span><strong className="tf-num">{workflow.edges.length}</strong>连线</span>
              <span><strong className="tf-num">{categoryCounts.source}</strong>信源</span>
              <span><strong className="tf-num">{categoryCounts.control}</strong>控制</span>
              <span><strong className="tf-num">{categoryCounts.action}</strong>动作</span>
            </div>
            <div className="tf-validation">
              <div className="tf-validation__head">
                <span className={validation.ok ? 'is-ok' : 'is-warn'}>
                  {validation.ok ? '结构检查通过' : `${validation.errors.length} 项待修正`}
                </span>
                <StudioIcon name={validation.ok ? 'check' : 'alert'} size={14} />
              </div>
              {!validation.ok && (
                <ul>
                  {validation.errors.slice(0, 5).map(error => <li key={error}>{error}</li>)}
                  {validation.errors.length > 5 && <li>还有 {validation.errors.length - 5} 项…</li>}
                </ul>
              )}
            </div>
          </section>

          <section className="tf-inspector__section">
            <div className="tf-inspector__section-head"><span>运行</span></div>
            <p className="tf-inspector__note">
              运行会使用当前草稿的快照，编辑不会影响已开始的实例。人工任务会进入收件箱，等待事件可在运行面板模拟到达。
            </p>
            <div className="tf-inspector__actions">
              {activeRun === undefined ? (
                <button
                  type="button"
                  className="tf-button tf-button--primary"
                  onClick={onRun}
                  disabled={running || !validation.ok}
                  title={validation.ok ? '运行当前草稿' : '先修正结构问题'}
                >
                  <StudioIcon name="play" size={14} />
                  运行流程
                </button>
              ) : (
                <button type="button" className="tf-button tf-button--danger" onClick={onCancelRun}>
                  <StudioIcon name="cancel" size={14} />
                  取消运行
                </button>
              )}
              <button type="button" className="tf-button" onClick={onOpenInbox}>
                <StudioIcon name="inbox" size={14} />
                人工收件箱
              </button>
            </div>
          </section>

          <section className="tf-inspector__section tf-inspector__section--danger">
            <div className="tf-inspector__section-head"><span>删除流程</span></div>
            <p className="tf-inspector__note">删除后流程定义不可恢复；已有运行记录会保留。</p>
            <button
              type="button"
              className={`tf-button tf-button--danger${confirmDeleteWorkflow ? ' is-armed' : ''}`}
              onClick={() => {
                if (!confirmDeleteWorkflow) {
                  setConfirmDeleteWorkflow(true)
                  return
                }
                onDeleteWorkflow()
              }}
            >
              <StudioIcon name="trash" size={14} />
              {confirmDeleteWorkflow ? '再次点击确认删除' : '删除这个流程'}
            </button>
          </section>
        </div>
      </aside>
    )
  }

  const ports = portsForNode(node)
  const fields = node.fields

  return (
    <aside
      ref={panel.panelRef}
      id="tf-studio-inspector"
      className="tf-inspector"
      aria-label="节点检查器"
      style={{ '--tf-inspector-accent': category.accent, ...panel.style } as CSSProperties}
    >
      <PanelResizeHandle edge="left" panel={panel} />
      <header className="tf-inspector__head tf-inspector__head--node">
        <span className="tf-inspector__node-icon">
          <StudioIcon name={type.icon} size={17} />
        </span>
        <div>
          <div className="tf-inspector__eyebrow">{category.label} · {type.mode}</div>
          <h2>{type.label}</h2>
        </div>
        <button type="button" className="tf-inspector__close" onClick={onClose} aria-label="关闭节点检查器">
          <StudioIcon name="close" size={14} />
        </button>
      </header>
      <div className="tf-inspector__scroll">
        <p className="tf-inspector__type-desc">{type.description}</p>
        <div className="tf-node-id tf-num">#{node.id}</div>
        {node.tool !== undefined && (
          <div className="tf-tool-summary">
            <StudioIcon name={node.tool.icon} size={14} />
            <div>
              <strong>{node.tool.name}</strong>
              <span>{TOOL_HANDLER_LABELS[node.tool.handler]} · {node.tool.parameters.length} 个参数 · {node.tool.dryRun ? '默认试运行' : '真实执行'}</span>
            </div>
            <button type="button" onClick={() => onEditTool(node.tool!)}>
              编辑工具
            </button>
          </div>
        )}

        <section className="tf-inspector__section">
          <label className="tf-field">
            <span className="tf-field__label">节点标题</span>
            <input
              className="tf-input"
              value={node.title}
              maxLength={160}
              onChange={event => onUpdateNode({ title: event.target.value })}
            />
          </label>
          <label className="tf-field">
            <span className="tf-field__label">节点说明</span>
            <textarea
              className="tf-textarea"
              rows={2}
              value={node.description}
              maxLength={2000}
              placeholder="可选，写给维护者看。"
              onChange={event => onUpdateNode({ description: event.target.value })}
            />
          </label>
        </section>

        {type.fields.length > 0 && (
          <section className="tf-inspector__section">
            <div className="tf-inspector__section-head">
              <span>节点配置</span>
              <span className="tf-inspector__saving">{saving ? '保存中…' : ''}</span>
            </div>
            {type.id === 'agent.task' && modelCatalog !== undefined && modelCatalog.providers.length > 0 && (
              <AgentModelPicker
                catalog={modelCatalog}
                fields={fields}
                onChange={next => onUpdateNode({ fields: next })}
              />
            )}
            {type.fields.map(field => {
              if (type.id === 'agent.task'
                && modelCatalog !== undefined
                && modelCatalog.providers.length > 0
                && AGENT_MODEL_KEYS.has(field.key)
                && (field.key !== 'agentPreset' || modelCatalog.presets.items.length > 0)) return null
              if (type.id === 'agent.task'
                && field.key === 'outputFields'
                && fields.outputFormat !== 'json') return null
              return field.key === 'workflowId' ? (
                <WorkflowPicker
                  key={field.key}
                  field={field}
                  value={fields[field.key]}
                  workflows={workflows}
                  currentWorkflowId={workflow.id}
                  onChange={value => onUpdateNode({ fields: { ...fields, [field.key]: value } })}
                />
              ) : (
                <NodeField
                  key={field.key}
                  field={field}
                  value={fields[field.key]}
                  onChange={value => onUpdateNode({ fields: { ...fields, [field.key]: value } })}
                />
              )
            })}
          </section>
        )}

        {(() => {
          const data = readAgentOutput(run?.nodes[node.id]?.output)
          if (data === undefined) return null
          return (
            <section className="tf-inspector__section tf-inspector__section--agent-output">
              <div className="tf-inspector__section-head">
                <span>执行结果</span>
                <span className="tf-num">{data.toolCalls.length} 次工具调用</span>
              </div>
              <AgentOutput data={data} title={node.title} compact />
            </section>
          )
        })()}

        <section className="tf-inspector__section">
          <div className="tf-inspector__section-head"><span>连接</span></div>
          <div className="tf-port-summary">
            <div>
              <span>入口</span>
              <strong>{ports.inputs.length}</strong>
            </div>
            <div>
              <span>出口</span>
              <strong>{ports.outputs.length}</strong>
            </div>
            {ports.outputs.length > 1 && (
              <p>拖拽右侧各分支端口，把不同条件接到不同节点。</p>
            )}
          </div>
        </section>

        <section className="tf-inspector__section tf-inspector__section--danger">
          <div className="tf-inspector__section-head"><span>删除节点</span></div>
          <button
            type="button"
            className={`tf-button tf-button--danger${confirmDeleteNode ? ' is-armed' : ''}`}
            onClick={() => {
              if (!confirmDeleteNode) {
                setConfirmDeleteNode(true)
                return
              }
              onDeleteNode()
            }}
          >
            <StudioIcon name="trash" size={14} />
            {confirmDeleteNode ? '再次点击确认删除' : '删除节点及其连线'}
          </button>
        </section>
      </div>
    </aside>
  )
}

function ConfigEditor({
  config,
  onChange,
}: {
  config: readonly WorkflowConfigEntry[]
  onChange: (config: readonly WorkflowConfigEntry[]) => void
}) {
  return (
    <section className="tf-inspector__section">
      <div className="tf-inspector__section-head">
        <span>流程配置</span>
        <span className="tf-num">{config.length}</span>
      </div>
      <p className="tf-inspector__note">
        运行开始时注入 <code>config</code>；信源/HTTP/模板可用 <code>{'{{config.key}}'}</code> 引用。
      </p>
      <div className="tf-config-editor">
        {config.map((entry, index) => (
          <div className="tf-config-row" key={index}>
            <input
              className="tf-input tf-input--mono"
              value={entry.key}
              placeholder="key"
              aria-label="配置键"
              onChange={event => onChange(config.map((item, position) =>
                position === index ? { ...item, key: event.target.value } : item))}
            />
            <input
              className="tf-input"
              value={entry.value}
              placeholder="value"
              aria-label="配置值"
              onChange={event => onChange(config.map((item, position) =>
                position === index ? { ...item, value: event.target.value } : item))}
            />
            <button
              type="button"
              onClick={() => onChange(config.filter((_item, position) => position !== index))}
              aria-label="删除配置项"
            >
              <StudioIcon name="close" size={12} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="tf-add-row"
          onClick={() => onChange([...config, { key: `config_${config.length + 1}`, value: '' }])}
          disabled={config.length >= 50}
        >
          <StudioIcon name="plus" size={13} />
          添加配置项
        </button>
      </div>
    </section>
  )
}

function WorkflowPicker({
  field,
  value,
  workflows,
  currentWorkflowId,
  onChange,
}: {
  field: FieldDefinition
  value: unknown
  workflows: readonly StudioWorkflow[]
  currentWorkflowId: string
  onChange: (value: unknown) => void
}) {
  const current = typeof value === 'string' ? value : ''
  const options = workflows.filter(workflow =>
    workflow.status === 'published' && workflow.id !== currentWorkflowId)
  const selectedKnown = options.some(workflow => workflow.id === current)
  return (
    <label className="tf-field">
      <span className="tf-field__label">{field.label}</span>
      <select
        className="tf-select"
        value={current}
        onChange={event => onChange(event.target.value)}
      >
        <option value="">选择已发布流程</option>
        {current !== '' && !selectedKnown && (
          <option value={current}>{current}（当前不可用）</option>
        )}
        {options.map(workflow => (
          <option key={workflow.id} value={workflow.id}>
            {workflow.name} · v{workflow.publishedVersion ?? workflow.version}
          </option>
        ))}
      </select>
      <span className="tf-field__help">
        {options.length === 0
          ? '当前账户还没有可调用的已发布流程；先发布一个流程再回来选择。'
          : field.help ?? '子流程使用发布快照运行。'}
      </span>
    </label>
  )
}

function encodeModelValue(provider: string, model: string): string {
  return `${encodeURIComponent(provider)}::${encodeURIComponent(model)}`
}

function decodeModelValue(value: string): { provider: string; model: string } | undefined {
  const index = value.indexOf('::')
  if (index <= 0) return undefined
  try {
    const provider = decodeURIComponent(value.slice(0, index))
    const model = decodeURIComponent(value.slice(index + 2))
    return provider === '' || model === '' ? undefined : { provider, model }
  } catch {
    return undefined
  }
}

function findCatalogModel(
  catalog: StudioModelCatalog,
  provider: string,
  model: string,
): StudioModelChoice | undefined {
  return catalog.providers
    .find(entry => entry.id === provider)
    ?.models.find(entry => entry.id === model)
}

function AgentModelPicker({
  catalog,
  fields,
  onChange,
}: {
  catalog: StudioModelCatalog
  fields: Record<string, unknown>
  onChange: (fields: Record<string, unknown>) => void
}) {
  const provider = typeof fields.provider === 'string' ? fields.provider.trim() : ''
  const model = typeof fields.model === 'string' ? fields.model.trim() : ''
  const effort = typeof fields.reasoningEffort === 'string' ? fields.reasoningEffort.trim() : ''
  const explicit = provider !== '' && model !== ''
  const effectiveProvider = explicit ? provider : catalog.default.provider
  const effectiveModel = explicit ? model : catalog.default.model
  const selectedModel = findCatalogModel(catalog, effectiveProvider, effectiveModel)
  const modelValue = explicit ? encodeModelValue(provider, model) : ''
  const selectedKnown = explicit
    ? catalog.providers.some(entry => entry.id === provider && entry.models.some(item => item.id === model))
    : true
  const efforts = selectedModel?.reasoning?.efforts ?? []
  const effortKnown = effort === '' || efforts.some(item => item.id === effort)
  const defaultLabel = catalog.default.provider === '' || catalog.default.model === ''
    ? 'DSH 默认模型'
    : `DSH 默认 · ${catalog.default.provider}/${catalog.default.model}`

  const preset = typeof fields.agentPreset === 'string' ? fields.agentPreset.trim() : ''
  const presetKnown = preset === '' || catalog.presets.items.some(item => item.id === preset)
  const presetDefault = catalog.presets.default

  return (
    <>
      {catalog.presets.items.length > 0 && (
        <label className="tf-field">
          <span className="tf-field__label">工作模式</span>
          <select
            className="tf-select"
            value={preset}
            onChange={event => onChange({ ...fields, agentPreset: event.target.value })}
          >
            <option value="">
              {presetDefault === undefined ? 'DSH 默认模式' : `DSH 默认 · ${presetDefault}`}
            </option>
            {catalog.presets.items.map(item => (
              <option key={item.id} value={item.id} disabled={item.broken !== undefined}>
                {item.name ?? item.id}{item.broken === undefined ? '' : '（不可用）'}
              </option>
            ))}
            {!presetKnown && <option value={preset}>{preset}（当前不可用）</option>}
          </select>
          <span className="tf-field__help">
            {catalog.presets.items.find(item => item.id === preset)?.description
              ?? '决定 Agent 可用的工具；standard 通常包含工作区读写。'}
          </span>
        </label>
      )}

      <label className="tf-field">
        <span className="tf-field__label">模型</span>
        <select
          className="tf-select"
          value={modelValue}
          onChange={event => {
            const nextRoute = decodeModelValue(event.target.value)
            if (nextRoute === undefined) {
              onChange({ ...fields, provider: '', model: '', reasoningEffort: '' })
              return
            }
            const nextModel = findCatalogModel(catalog, nextRoute.provider, nextRoute.model)
            const nextEfforts = nextModel?.reasoning?.efforts ?? []
            const keepEffort = nextEfforts.some(item => item.id === effort)
            onChange({
              ...fields,
              provider: nextRoute.provider,
              model: nextRoute.model,
              reasoningEffort: keepEffort ? effort : '',
            })
          }}
        >
          <option value="">{defaultLabel}</option>
          {explicit && !selectedKnown && (
            <option value={modelValue}>{provider}/{model}（不在当前目录）</option>
          )}
          {catalog.providers.map(entry => (
            <optgroup key={entry.id} label={entry.name}>
              {entry.models.map(item => (
                <option key={`${entry.id}/${item.id}`} value={encodeModelValue(entry.id, item.id)}>
                  {item.name}{item.name === item.id ? '' : ` · ${item.id}`} · {entry.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="tf-field__help">
          {selectedModel?.description
            ?? (explicit ? '运行时会使用这个模型路由。' : '留空跟随 DSH 当前默认模型。')}
        </span>
      </label>

      <label className="tf-field">
        <span className="tf-field__label">推理强度</span>
        <select
          className="tf-select"
          value={effort}
          disabled={efforts.length === 0}
          onChange={event => onChange({ ...fields, reasoningEffort: event.target.value })}
        >
          <option value="">模型默认{selectedModel?.reasoning?.defaultEffort === undefined
            ? ''
            : `（${selectedModel.reasoning.defaultEffort}）`}</option>
          {efforts.map(item => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
          {!effortKnown && <option value={effort}>{effort}（当前不可用）</option>}
        </select>
        <span className="tf-field__help">
          {efforts.length === 0
            ? '该模型没有提供可选的推理强度。'
            : '由模型提供方定义；留空使用模型默认强度。'}
        </span>
      </label>

      {catalog.failures.length > 0 && (
        <p className="tf-inspector__note">
          部分模型目录读取失败：{catalog.failures.map(entry => entry.provider || '未知提供方').join('、')}
        </p>
      )}
    </>
  )
}

function NodeField({
  field,
  value,
  onChange,
}: {
  field: FieldDefinition
  value: unknown
  onChange: (value: unknown) => void
}) {
  if (field.type === 'branches') {
    return (
      <BranchesEditor
        label={field.label}
        help={field.help}
        branches={parseBranches(value)}
        onChange={onChange}
      />
    )
  }
  if (field.type === 'file') {
    return <FileField field={field} value={value} onChange={onChange} />
  }
  if (field.type === 'form') {
    return (
      <FormEditor
        label={field.label}
        help={field.help}
        fields={parseFormFields(value)}
        onChange={onChange}
      />
    )
  }
  if (field.type === 'boolean') {
    return (
      <div className="tf-field">
        <span className="tf-field__label">{field.label}</span>
        <button
          type="button"
          role="switch"
          aria-checked={value === true}
          className={`tf-switch${value === true ? ' is-on' : ''}`}
          onClick={() => onChange(value !== true)}
        >
          <span />
          <em>{value === true ? '开' : '关'}</em>
        </button>
        {field.help !== undefined && <span className="tf-field__help">{field.help}</span>}
      </div>
    )
  }
  if (field.type === 'select') {
    return (
      <label className="tf-field">
        <span className="tf-field__label">{field.label}</span>
        <select
          className="tf-select"
          value={String(value ?? '')}
          onChange={event => onChange(event.target.value)}
        >
          {(field.options ?? []).map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        {field.help !== undefined && <span className="tf-field__help">{field.help}</span>}
      </label>
    )
  }
  if (field.type === 'number') {
    return (
      <label className="tf-field">
        <span className="tf-field__label">{field.label}</span>
        <input
          className="tf-input tf-num"
          type="number"
          value={typeof value === 'number' && Number.isFinite(value) ? value : ''}
          min={field.min}
          max={field.max}
          onChange={event => {
            const next = event.target.value === '' ? 0 : Number(event.target.value)
            onChange(Number.isFinite(next) ? next : 0)
          }}
        />
        {field.help !== undefined && <span className="tf-field__help">{field.help}</span>}
      </label>
    )
  }
  if (field.type === 'textarea') {
    return (
      <label className="tf-field">
        <span className="tf-field__label">{field.label}</span>
        <textarea
          className="tf-textarea"
          rows={3}
          value={typeof value === 'string' ? value : ''}
          placeholder={field.placeholder}
          maxLength={20_000}
          onChange={event => onChange(event.target.value)}
        />
        {field.help !== undefined && <span className="tf-field__help">{field.help}</span>}
      </label>
    )
  }
  if (field.type === 'date') {
    return (
      <label className="tf-field">
        <span className="tf-field__label">{field.label}</span>
        <input
          className="tf-input"
          type="date"
          value={typeof value === 'string' ? value : ''}
          onChange={event => onChange(event.target.value)}
        />
        {field.help !== undefined && <span className="tf-field__help">{field.help}</span>}
      </label>
    )
  }
  return (
    <label className="tf-field">
      <span className="tf-field__label">{field.label}</span>
      <input
        className="tf-input"
        value={typeof value === 'string' ? value : ''}
        placeholder={field.placeholder}
        maxLength={20_000}
        onChange={event => onChange(event.target.value)}
      />
      {field.help !== undefined && <span className="tf-field__help">{field.help}</span>}
    </label>
  )
}

function BranchesEditor({
  label,
  help,
  branches,
  onChange,
}: {
  label: string
  help?: string
  branches: BranchDefinition[]
  onChange: (branches: BranchDefinition[]) => void
}) {
  const update = (index: number, patch: Partial<BranchDefinition>) => {
    onChange(branches.map((branch, current) => current === index ? { ...branch, ...patch } : branch))
  }
  const remove = (index: number) => {
    onChange(branches.filter((_branch, current) => current !== index))
  }
  const add = () => {
    const id = `branch-${crypto.randomUUID().slice(0, 6)}`
    onChange([...branches, {
      id,
      label: '新分支',
      field: 'decision',
      operator: 'equals',
      value: '',
      isDefault: branches.length === 0,
    }])
  }
  const setDefault = (index: number, isDefault: boolean) => {
    onChange(branches.map((branch, current) => ({
      ...branch,
      isDefault: current === index ? isDefault : (isDefault ? false : branch.isDefault),
    })))
  }

  return (
    <div className="tf-field tf-field--editor">
      <span className="tf-field__label">{label}</span>
      <div className="tf-branches">
        {branches.map((branch, index) => (
          <div className="tf-branch-editor" key={branch.id}>
            <div className="tf-branch-editor__top">
              <span className="tf-branch-editor__index tf-num">{String(index + 1).padStart(2, '0')}</span>
              <input
                className="tf-input"
                value={branch.label}
                maxLength={40}
                aria-label="分支名称"
                onChange={event => update(index, { label: event.target.value })}
              />
              <label className="tf-branch-editor__default" title="默认分支必须放在最后">
                <input
                  type="checkbox"
                  checked={branch.isDefault === true}
                  onChange={event => setDefault(index, event.target.checked)}
                />
                默认
              </label>
              <button type="button" onClick={() => remove(index)} aria-label="删除分支">
                <StudioIcon name="close" size={12} />
              </button>
            </div>
            {branch.isDefault !== true && (
              <div className="tf-branch-editor__rule">
                <input
                  className="tf-input tf-input--mono"
                  value={branch.field}
                  placeholder="decision"
                  aria-label="判断字段"
                  onChange={event => update(index, { field: event.target.value })}
                />
                <select
                  className="tf-select"
                  value={branch.operator}
                  aria-label="判断方式"
                  onChange={event => update(index, { operator: event.target.value as BranchOperator })}
                >
                  {BRANCH_OPERATORS.map(operator => (
                    <option key={operator} value={operator}>{OPERATOR_LABELS[operator]}</option>
                  ))}
                </select>
                {branch.operator !== 'exists' && (
                  <input
                    className="tf-input"
                    value={branch.value}
                    placeholder="值"
                    aria-label="判断值"
                    onChange={event => update(index, { value: event.target.value })}
                  />
                )}
              </div>
            )}
          </div>
        ))}
        <button type="button" className="tf-add-row" onClick={add} disabled={branches.length >= 8}>
          <StudioIcon name="plus" size={13} />
          添加分支
        </button>
      </div>
      <span className="tf-field__help">
        {help ?? '按顺序判断，只走第一个命中的分支；没有命中时走默认分支。'}
      </span>
    </div>
  )
}

function FormEditor({
  label,
  help,
  fields,
  onChange,
}: {
  label: string
  help?: string
  fields: FormFieldDefinition[]
  onChange: (fields: FormFieldDefinition[]) => void
}) {
  const update = (index: number, patch: Partial<FormFieldDefinition>) => {
    onChange(fields.map((field, current) => current === index ? { ...field, ...patch } : field))
  }
  const remove = (index: number) => {
    onChange(fields.filter((_field, current) => current !== index))
  }
  const add = () => {
    onChange([...fields, {
      key: `field_${fields.length + 1}`,
      label: '新字段',
      type: 'text',
    }])
  }
  return (
    <div className="tf-field tf-field--editor">
      <span className="tf-field__label">{label}</span>
      <div className="tf-form-editor">
        {fields.map((field, index) => (
          <div className="tf-form-editor__row" key={index}>
            <div className="tf-form-editor__main">
              <input
                className="tf-input"
                value={field.label}
                maxLength={60}
                aria-label="字段标签"
                onChange={event => update(index, { label: event.target.value })}
              />
              <input
                className="tf-input tf-input--mono"
                value={field.key}
                maxLength={60}
                aria-label="字段键"
                onChange={event => update(index, { key: event.target.value })}
              />
              <select
                className="tf-select"
                value={field.type}
                aria-label="字段类型"
                onChange={event => update(index, { type: normalizeFormFieldType(event.target.value) })}
              >
                <option value="text">文本</option>
                <option value="textarea">多行</option>
                <option value="number">数字</option>
                <option value="date">日期</option>
                <option value="select">下拉</option>
              </select>
              <label className="tf-form-editor__required">
                <input
                  type="checkbox"
                  checked={field.required === true}
                  onChange={event => update(index, { required: event.target.checked })}
                />
                必填
              </label>
              <button type="button" onClick={() => remove(index)} aria-label="删除字段">
                <StudioIcon name="close" size={12} />
              </button>
            </div>
            {field.type === 'select' && (
              <textarea
                className="tf-textarea tf-textarea--mono"
                rows={2}
                value={optionsText(field.options)}
                placeholder="每行一个：值=显示名"
                onChange={event => update(index, { options: parseOptions(event.target.value) })}
              />
            )}
          </div>
        ))}
        <button type="button" className="tf-add-row" onClick={add} disabled={fields.length >= 24}>
          <StudioIcon name="plus" size={13} />
          添加表单字段
        </button>
      </div>
      <span className="tf-field__help">
        {help ?? '收件箱会按这些字段生成表单；必填项不填写就不能提交。'}
      </span>
    </div>
  )
}


function FileField({
  field,
  value,
  onChange,
}: {
  field: FieldDefinition
  value: unknown
  onChange: (value: unknown) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const current = value !== null && typeof value === 'object'
    ? value as StudioFileValue
    : undefined
  return (
    <div className="tf-field">
      <span className="tf-field__label">{field.label}</span>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.json,.txt,text/csv,application/json,text/plain"
        hidden
        onChange={event => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file === undefined) return
          setBusy(true)
          setError(undefined)
          void uploadStudioFile(file)
            .then(meta => onChange({
              fileId: meta.id,
              fileName: meta.name,
              size: meta.size,
            }))
            .catch((cause: unknown) => {
              setError(cause instanceof Error ? cause.message : '上传失败')
            })
            .finally(() => setBusy(false))
        }}
      />
      <button
        type="button"
        className={`tf-file-picker${current === undefined ? ' is-empty' : ''}`}
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        <StudioIcon name="file" size={15} />
        <span>
          {busy
            ? '上传中…'
            : current === undefined
              ? '选择 CSV / JSON 文件'
              : current.fileName}
        </span>
        {current !== undefined && (
          <em>{formatBytes(current.size)}</em>
        )}
      </button>
      <span className="tf-field__help">
        {error ?? field.help ?? '文件上传后保存在本机，运行流程时读取。'}
      </span>
    </div>
  )
}

function formatBytes(value: number): string {
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / 1024 / 1024).toFixed(1)} MB`
}
