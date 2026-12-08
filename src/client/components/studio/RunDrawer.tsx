import { useEffect, useMemo, useState } from 'react'
import { isRecord, type StudioRun } from '../../../shared/studio'
import { isDatasetMeta, type ArtifactMeta, type DatasetMeta } from '../../../shared/studio-data'
import { studioArtifactRoute } from '../../../shared/routes'
import { nodeTypeOf } from '../../../shared/studio-registry'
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
    <section className="tf-rundrawer" aria-label="运行面板">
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
