import { useEffect, useMemo, useState } from 'react'
import { isRecord, isTerminalRun, type StudioRun } from '../../../shared/studio'
import { isDatasetMeta, type ArtifactMeta, type DatasetMeta } from '../../../shared/studio-data'
import { studioArtifactRoute } from '../../../shared/routes'
import { nodeTypeOf } from '../../../shared/studio-registry'
import { fetchStudioRun, receiveStudioWait } from '../../data/studio-api'
import { AgentOutput, readAgentOutput } from './AgentOutput'
import { PanelResizeHandle, usePanelSize } from './PanelResizeHandle'
import { StudioIcon } from './StudioIcon'

interface RunDrawerProps {
  run?: StudioRun
  open: boolean
  onClose: () => void
  onOpenInbox: () => void
  onSelectNode: (id: string) => void
  onReceiveWait: (nodeId: string, payload: Record<string, unknown>) => Promise<void>
}

const STATUS_LABEL: Record<string, string> = {
  running: '运行中',
  'awaiting-human': '等待人工',
  'awaiting-event': '等待事件',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
  pending: '待执行',
  succeeded: '已完成',
  skipped: '已跳过',
}

const NODE_STATUS_LABEL: Record<string, string> = {
  pending: '待执行',
  running: '执行中',
  'awaiting-human': '待人工',
  'awaiting-event': '待事件',
  succeeded: '完成',
  failed: '失败',
  skipped: '跳过',
  cancelled: '取消',
}

function duration(run: StudioRun): string {
  const start = new Date(run.startedAt).getTime()
  const end = run.endedAt === null ? Date.now() : new Date(run.endedAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end)) return '—'
  const seconds = Math.max(0, Math.round((end - start) / 1000))
  if (seconds < 60) return `${seconds}s`
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`
}

function clock(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function RunDrawer({
  run,
  open,
  onClose,
  onOpenInbox,
  onSelectNode,
  onReceiveWait,
}: RunDrawerProps) {
  const [payloads, setPayloads] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string>()
  const [errors, setErrors] = useState<Record<string, string>>({})

  const pendingWaits = useMemo(
    () => run?.waits.filter(wait => wait.status === 'pending') ?? [],
    [run],
  )
  const pendingTasks = useMemo(
    () => run?.tasks.filter(task => task.status === 'pending') ?? [],
    [run],
  )

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, open])

  const panel = usePanelSize({
    axis: 'y',
    storageKey: 'run-panel-height',
    defaultSize: 282,
    min: 160,
    label: '调节运行面板高度',
    controls: 'tf-run-drawer',
    active: open,
    max: element => {
      const stageHeight = element.parentElement?.clientHeight ?? 700
      return Math.max(160, Math.min(stageHeight * 0.7, stageHeight - 180))
    },
  })

  if (!open) return null

  const receive = async (nodeId: string, eventKey: string) => {
    if (busy !== undefined) return
    const raw = payloads[nodeId] ?? '{}'
    let payload: Record<string, unknown>
    try {
      const parsed = JSON.parse(raw) as unknown
      payload = typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
        ? parsed as Record<string, unknown>
        : { value: parsed }
    } catch {
      setErrors(current => ({ ...current, [nodeId]: '不是有效的 JSON' }))
      return
    }
    setBusy(nodeId)
    setErrors(current => {
      const next = { ...current }
      delete next[nodeId]
      return next
    })
    try {
      await onReceiveWait(nodeId, payload)
    } catch (cause) {
      setErrors(current => ({
        ...current,
        [nodeId]: cause instanceof Error ? cause.message : `事件 ${eventKey} 提交失败`,
      }))
    } finally {
      setBusy(undefined)
    }
  }

  return (
    <section
      ref={panel.panelRef}
      id="tf-run-drawer"
      className="tf-rundrawer"
      aria-label="运行面板"
      style={panel.style}
    >
      <PanelResizeHandle edge="top" panel={panel} />
      <header className="tf-rundrawer__head">
        <div className="tf-rundrawer__title">
          <span className={`tf-run-dot tf-run-dot--${run?.status ?? 'idle'}${run?.status === 'running' ? ' is-pulse' : ''}`} />
          <strong>{run === undefined ? '运行面板' : STATUS_LABEL[run.status] ?? run.status}</strong>
          {run !== undefined && (
            <span className="tf-rundrawer__meta">
              {run.workflowName} · v{run.workflowVersion} · {duration(run)}
            </span>
          )}
        </div>
        <div className="tf-rundrawer__acts">
          {pendingTasks.length > 0 && (
            <button type="button" className="tf-rundrawer__inbox" onClick={onOpenInbox}>
              <StudioIcon name="inbox" size={13} />
              {pendingTasks.length} 个任务
            </button>
          )}
          <button type="button" className="tf-icon-button" onClick={onClose} aria-label="收起运行面板">
            <StudioIcon name="chevron" size={15} />
          </button>
        </div>
      </header>

      {run === undefined ? (
        <div className="tf-rundrawer__empty">
          <StudioIcon name="play" size={20} />
          <div>
            <strong>还没有选中的运行</strong>
            <p>点击“运行流程”后，这里会显示每个节点与日志。</p>
          </div>
        </div>
      ) : (
        <div className="tf-rundrawer__body">
          <section className="tf-rundrawer__nodes">
            <div className="tf-rundrawer__section-label">节点</div>
            <div className="tf-rundrawer__node-list">
              {run.graph.nodes.map(node => {
                const state = run.nodes[node.id]
                const type = nodeTypeOf(node)
                if (state === undefined) return null
                return (
                  <button
                    key={node.id}
                    type="button"
                    className={`tf-run-node is-${state.status}`}
                    onClick={() => onSelectNode(node.id)}
                    title={state.error ?? undefined}
                  >
                    <span className={`tf-run-node__dot is-${state.status}`} />
                    <span className="tf-run-node__icon" style={{ color: type?.accent }}>
                      <StudioIcon name={type?.icon ?? 'stop'} size={13} />
                    </span>
                    <span className="tf-run-node__title">{node.title}</span>
                    <span className="tf-run-node__status">{NODE_STATUS_LABEL[state.status] ?? state.status}</span>
                    {state.attempts > 1 && <span className="tf-run-node__attempt tf-num">×{state.attempts}</span>}
                  </button>
                )
              })}
            </div>
          </section>

          <section className="tf-rundrawer__events">
            <AgentResults run={run} />
            <NonRealResults run={run} />
            <div className="tf-rundrawer__section-label">
              事件与任务
              {pendingWaits.length > 0 && <span>{pendingWaits.length} 个等待</span>}
            </div>
            {pendingWaits.length === 0 && pendingTasks.length === 0 && (
              <p className="tf-rundrawer__hint">当前没有等待中的事件或人工任务。</p>
            )}
            {pendingWaits.map(wait => {
              const node = run.graph.nodes.find(entry => entry.id === wait.nodeId)
              return (
                <div key={wait.nodeId} className="tf-wait-card">
                  <div className="tf-wait-card__head">
                    <StudioIcon name="pause" size={13} />
                    <strong>{node?.title ?? wait.nodeId}</strong>
                    <code>{wait.eventKey}</code>
                  </div>
                  <textarea
                    className="tf-textarea tf-textarea--mono"
                    rows={2}
                    value={payloads[wait.nodeId] ?? '{}'}
                    aria-label={`事件 ${wait.eventKey} 的数据`}
                    onChange={event => setPayloads(current => ({ ...current, [wait.nodeId]: event.target.value }))}
                  />
                  {errors[wait.nodeId] !== undefined && (
                    <span className="tf-wait-card__error">{errors[wait.nodeId]}</span>
                  )}
                  <button
                    type="button"
                    className="tf-button tf-button--small"
                    disabled={busy !== undefined}
                    onClick={() => void receive(wait.nodeId, wait.eventKey)}
                  >
                    {busy === wait.nodeId ? '提交中…' : '模拟事件到达'}
                  </button>
                </div>
              )
            })}
            {pendingTasks.map(task => (
              <button key={task.id} type="button" className="tf-run-task" onClick={onOpenInbox}>
                <span className="tf-inbox-item__mode is-human"><StudioIcon name="user" size={13} /></span>
                <span>
                  <strong>{task.nodeTitle}</strong>
                  <em>{task.mode === 'approval' ? '等待审批' : '等待填写'}</em>
                </span>
                <StudioIcon name="chevron" size={13} />
              </button>
            ))}
            <ChildRuns parent={run} open={open} onOpenInbox={onOpenInbox} />
            <div className="tf-rundrawer__section-label tf-rundrawer__section-label--spaced">数据与产物</div>
            <RunData run={run} />
          </section>

          <section className="tf-rundrawer__logs">
            <div className="tf-rundrawer__section-label">日志</div>
            <div className="tf-runlogs">
              {run.logs.slice(-80).map((log, index) => (
                <div key={`${log.at}-${index}`} className={`tf-runlog is-${log.level}`}>
                  <time className="tf-num">{clock(log.at)}</time>
                  <span>{log.text}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </section>
  )
}


function NonRealResults({ run }: { run: StudioRun }) {
  const results = run.graph.nodes.flatMap(node => {
    const output = run.nodes[node.id]?.output
    if (!isRecord(output)) return []
    if (output.simulated !== true && output.dryRun !== true) return []
    const text = typeof output.summary === 'string'
      ? output.summary
      : typeof output.text === 'string' ? output.text
        : typeof output.note === 'string' ? output.note
          : typeof output.datasetName === 'string' ? `演示数据集：${output.datasetName}` : ''
    return [{ node, simulated: output.simulated === true, text }]
  })
  if (results.length === 0) return null
  return (
    <>
      <div className="tf-rundrawer__section-label">模拟 / 试运行</div>
      {results.map(entry => (
        <div className="tf-nonreal-result" key={entry.node.id}>
          <div className="tf-nonreal-result__head">
            <StudioIcon name="alert" size={13} />
            <strong>{entry.node.title}</strong>
            <span>{entry.simulated ? '模拟结果，不是真实执行' : '试运行，没有发送真实请求'}</span>
          </div>
          {entry.text !== '' && <p>{entry.text}</p>}
        </div>
      ))}
    </>
  )
}

function AgentResults({ run }: { run: StudioRun }) {
  const results = run.graph.nodes.flatMap(node => {
    const data = readAgentOutput(run.nodes[node.id]?.output)
    return data === undefined ? [] : [{ node, data }]
  })
  if (results.length === 0) return null
  return (
    <>
      <div className="tf-rundrawer__section-label">Agent 执行</div>
      {results.map(entry => (
        <AgentOutput
          key={entry.node.id}
          data={entry.data}
          title={entry.node.title}
          compact
        />
      ))}
    </>
  )
}

function childRunIds(run: StudioRun): string[] {
  const ids: string[] = []
  const push = (value: unknown): void => {
    if (typeof value === 'string' && value !== '') ids.push(value)
  }
  const collectResults = (value: unknown): void => {
    if (!Array.isArray(value)) return
    for (const entry of value) {
      if (!isRecord(entry) || !isRecord(entry.result)) continue
      push(entry.result.childRunId)
    }
  }
  for (const node of Object.values(run.nodes)) {
    if (!isRecord(node.output)) continue
    push(node.output.childRunId)
    if (isRecord(node.output.loop)) {
      push(node.output.loop.childRunId)
      collectResults(node.output.loop.results)
    }
    collectResults(node.output.results)
  }
  return [...new Set(ids)]
}

interface ChildRunsProps {
  parent: StudioRun
  open: boolean
  onOpenInbox: () => void
}

function ChildRuns({ parent, open, onOpenInbox }: ChildRunsProps) {
  const allIds = useMemo(() => childRunIds(parent), [parent])
  const key = allIds.slice(-8).join('|')
  const [children, setChildren] = useState<StudioRun[]>([])
  const [loading, setLoading] = useState(false)
  const [payloads, setPayloads] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string>()
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open || key === '') {
      setChildren([])
      setLoading(false)
      return
    }
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const ids = key.split('|')
    setLoading(true)
    const load = async () => {
      const next = (await Promise.all(ids.map(async id => {
        try {
          return await fetchStudioRun(id)
        } catch {
          return undefined
        }
      }))).filter((entry): entry is StudioRun => entry !== undefined)
      if (cancelled) return
      setChildren(next)
      setLoading(false)
      if (next.some(child => !isTerminalRun(child.status))) {
        timer = setTimeout(() => void load(), 1_500)
      }
    }
    void load()
    return () => {
      cancelled = true
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [key, open])

  if (!open || allIds.length === 0) return null

  const receive = async (child: StudioRun, wait: StudioRun['waits'][number]): Promise<void> => {
    const stateKey = `${child.id}:${wait.nodeId}`
    if (busy !== undefined) return
    const raw = payloads[stateKey] ?? '{}'
    let payload: Record<string, unknown>
    try {
      const parsed = JSON.parse(raw) as unknown
      payload = typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
        ? parsed as Record<string, unknown>
        : { value: parsed }
    } catch {
      setErrors(current => ({ ...current, [stateKey]: '不是有效的 JSON' }))
      return
    }
    setBusy(stateKey)
    setErrors(current => {
      const next = { ...current }
      delete next[stateKey]
      return next
    })
    try {
      await receiveStudioWait(child.id, wait.nodeId, payload)
      const next = await fetchStudioRun(child.id)
      setChildren(current => current.map(entry => entry.id === child.id ? next : entry))
    } catch (cause) {
      setErrors(current => ({
        ...current,
        [stateKey]: cause instanceof Error ? cause.message : `事件 ${wait.eventKey} 提交失败`,
      }))
    } finally {
      setBusy(undefined)
    }
  }

  return (
    <>
      <div className="tf-rundrawer__section-label tf-rundrawer__section-label--spaced">
        子流程运行
        {allIds.length > 8 && <span>最近 8 个</span>}
      </div>
      {children.length === 0 && (
        <p className="tf-rundrawer__hint">
          {loading ? '正在读取子流程…' : '子流程运行快照不可读取。'}
        </p>
      )}
      {children.map(child => {
        const pendingWaits = child.waits.filter(wait => wait.status === 'pending')
        const pendingTasks = child.tasks.filter(task => task.status === 'pending')
        return (
          <div className="tf-childrun" key={child.id}>
            <div className="tf-childrun__head">
              <span className={`tf-run-dot tf-run-dot--${child.status}${child.status === 'running' ? ' is-pulse' : ''}`} />
              <strong>{child.workflowName}</strong>
              <span className="tf-childrun__status">{STATUS_LABEL[child.status] ?? child.status}</span>
              <code>{child.id.slice(0, 8)}</code>
            </div>
            {pendingTasks.length > 0 && (
              <button type="button" className="tf-run-task" onClick={onOpenInbox}>
                <span className="tf-inbox-item__mode is-human"><StudioIcon name="user" size={13} /></span>
                <span>
                  <strong>子流程人工任务</strong>
                  <em>{pendingTasks.length} 个待处理</em>
                </span>
                <StudioIcon name="chevron" size={13} />
              </button>
            )}
            {pendingWaits.map(wait => {
              const node = child.graph.nodes.find(entry => entry.id === wait.nodeId)
              const stateKey = `${child.id}:${wait.nodeId}`
              return (
                <div key={stateKey} className="tf-wait-card">
                  <div className="tf-wait-card__head">
                    <StudioIcon name="pause" size={13} />
                    <strong>{node?.title ?? wait.nodeId}</strong>
                    <code>{wait.eventKey}</code>
                  </div>
                  <textarea
                    className="tf-textarea tf-textarea--mono"
                    rows={2}
                    value={payloads[stateKey] ?? '{}'}
                    aria-label={`子流程事件 ${wait.eventKey} 的数据`}
                    onChange={event => setPayloads(current => ({ ...current, [stateKey]: event.target.value }))}
                  />
                  {errors[stateKey] !== undefined && (
                    <span className="tf-wait-card__error">{errors[stateKey]}</span>
                  )}
                  <button
                    type="button"
                    className="tf-button tf-button--small"
                    disabled={busy !== undefined}
                    onClick={() => void receive(child, wait)}
                  >
                    {busy === stateKey ? '提交中…' : '送达子流程事件'}
                  </button>
                </div>
              )
            })}
            {pendingWaits.length === 0 && pendingTasks.length === 0 && !isTerminalRun(child.status) && (
              <p className="tf-rundrawer__hint">子流程执行中；父流程会在它结束后继续。</p>
            )}
          </div>
        )
      })}
    </>
  )
}

function RunData({ run }: { run: StudioRun }) {
  const datasets = new Map<string, { node: StudioRun['graph']['nodes'][number]; meta: DatasetMeta }>()
  const artifacts = new Map<string, { node: StudioRun['graph']['nodes'][number]; meta: ArtifactMeta }>()
  for (const node of run.graph.nodes) {
    const output = run.nodes[node.id]?.output
    if (!isRecord(output)) continue
    if (isDatasetMeta(output.dataset) && !datasets.has(output.dataset.id)) {
      datasets.set(output.dataset.id, { node, meta: output.dataset })
    }
    if (isRecord(output.artifact)
      && typeof output.artifact.name === 'string'
      && !artifacts.has(output.artifact.name)) {
      artifacts.set(output.artifact.name, {
        node,
        meta: output.artifact as unknown as ArtifactMeta,
      })
    }
  }
  if (datasets.size === 0 && artifacts.size === 0) {
    return <p className="tf-rundrawer__hint">运行信源或导出动作后，这里会显示数据集与产物文件。</p>
  }
  return (
    <div className="tf-rundata">
      {[...datasets.values()].map(entry => (
        <div className="tf-rundata__item" key={entry.meta.id}>
          <div className="tf-rundata__head">
            <StudioIcon name="package" size={13} />
            <strong>{entry.node.title}</strong>
          </div>
          <div className="tf-dataset">
            <div className="tf-dataset__meta">
              <strong>{entry.meta.name}</strong>
              <span className="tf-num">
                {entry.meta.rowCount} 行 · {entry.meta.columns.length} 列
                {entry.meta.truncated ? ' · 已截断' : ''}
              </span>
            </div>
            <div className="tf-dataset__table-wrap">
              <table className="tf-dataset__table">
                <thead>
                  <tr>
                    {entry.meta.columns.slice(0, 6).map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entry.meta.preview.slice(0, 4).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {entry.meta.columns.slice(0, 6).map(column => (
                        <td key={column.key}>{formatCell(row[column.key])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <span className="tf-dataset__source">{entry.meta.source}</span>
          </div>
        </div>
      ))}
      {[...artifacts.values()].map(entry => (
        <div className="tf-rundata__item" key={entry.meta.name}>
          <div className="tf-rundata__head">
            <StudioIcon name="file" size={13} />
            <strong>{entry.node.title}</strong>
          </div>
          <a
            className="tf-artifact"
            href={`/${studioArtifactRoute(run.id, entry.meta.name)}`}
            download
          >
            <StudioIcon name="file" size={13} />
            <span>{entry.meta.name}</span>
            <em>{formatBytes(entry.meta.size)}</em>
          </a>
        </div>
      ))}
    </div>
  )
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'object') return JSON.stringify(value)
  const text = String(value)
  return text.length > 40 ? `${text.slice(0, 39)}…` : text
}

function formatBytes(value: number): string {
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / 1024 / 1024).toFixed(1)} MB`
}
