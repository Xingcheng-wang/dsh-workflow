import { useMemo, useState } from 'react'
import type { StudioRunSummary, StudioWorkflow } from '../../../shared/studio'
import type { StudioAccountSummary } from '../../../shared/studio-account'
import { StudioIcon } from './StudioIcon'

interface StudioRailProps {
  workflows: readonly StudioWorkflow[]
  account?: StudioAccountSummary
  selectedId?: string
  runs: readonly StudioRunSummary[]
  busy: boolean
  onSelect: (id: string) => void
  onCreate: (name: string) => Promise<void>
}

const RUN_LABEL: Record<string, string> = {
  running: '运行中',
  'awaiting-human': '待人工',
  'awaiting-event': '待事件',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

export function StudioRail({
  workflows,
  account,
  selectedId,
  runs,
  busy,
  onSelect,
  onCreate,
}: StudioRailProps) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [pending, setPending] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const latestRun = useMemo(() => {
    const map = new Map<string, StudioRunSummary>()
    for (const run of runs) {
      if (!map.has(run.workflowId)) map.set(run.workflowId, run)
    }
    return map
  }, [runs])

  const filtered = workflows.filter(workflow =>
    query.trim() === '' || workflow.name.toLowerCase().includes(query.trim().toLowerCase()))
  const isCollapsed = collapsed && query.trim() === ''
  const accountHint = account?.guest === true
    ? '教学案例'
    : account?.id === 'k' ? '外贸流程' : '我的流程'

  const submit = async () => {
    const trimmed = name.trim()
    if (trimmed === '' || pending) return
    setPending(true)
    try {
      await onCreate(trimmed.slice(0, 120))
      setName('')
      setCreating(false)
      setCollapsed(false)
    } catch {
      // The page reports the failure; keep the form open for a retry.
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="tf-wf-rail" aria-label="流程列表">
      <header className="tf-wf-rail__head">
        <div>
          <div className="tf-wf-rail__eyebrow">Workflows</div>
          <h2>流程</h2>
        </div>
        <button
          type="button"
          className="tf-icon-button"
          onClick={() => setCreating(current => !current)}
          aria-label="新建流程"
          title="新建流程"
          disabled={busy}
        >
          <StudioIcon name={creating ? 'close' : 'plus'} size={16} />
        </button>
      </header>

      {creating && (
        <div className="tf-wf-create">
          <input
            autoFocus
            className="tf-input"
            value={name}
            maxLength={120}
            placeholder="新流程名称"
            onChange={event => setName(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') void submit()
              if (event.key === 'Escape') setCreating(false)
            }}
          />
          <button type="button" onClick={() => void submit()} disabled={name.trim() === '' || pending}>
            {pending ? '创建中…' : '创建'}
          </button>
        </div>
      )}

      {workflows.length > 6 && (
        <label className="tf-wf-rail__search">
          <StudioIcon name="search" size={13} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="搜索流程"
            aria-label="搜索流程"
          />
        </label>
      )}

      <div className="tf-wf-rail__list">
        <button
          type="button"
          className="tf-wf-group"
          onClick={() => setCollapsed(current => !current)}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? '展开当前账户的流程' : '折叠当前账户的流程'}
        >
          <span className="tf-wf-group__mark" aria-hidden="true" />
          <span className="tf-wf-group__body">
            <strong>{account?.name ?? '当前账户'}</strong>
            <small>{accountHint} · {workflows.length} 个</small>
          </span>
          <span className={`tf-wf-group__chevron${isCollapsed ? '' : ' is-open'}`}>
            <StudioIcon name="chevron" size={13} />
          </span>
        </button>

        {!isCollapsed && filtered.map(workflow => {
          const active = workflow.id === selectedId
          const latest = latestRun.get(workflow.id)
          const runActive = latest !== undefined
            && (latest.status === 'running' || latest.status === 'awaiting-human' || latest.status === 'awaiting-event')
          return (
            <button
              key={workflow.id}
              type="button"
              className={`tf-wf-row${active ? ' is-active' : ''}`}
              aria-current={active ? 'true' : undefined}
              onClick={() => onSelect(workflow.id)}
            >
              <span className="tf-wf-row__mark">
                <span className={`tf-run-dot tf-run-dot--${latest?.status ?? 'idle'}${runActive ? ' is-pulse' : ''}`} />
              </span>
              <span className="tf-wf-row__body">
                <span className="tf-wf-row__name">{workflow.name}</span>
                <span className="tf-wf-row__meta">
                  <em className={workflow.status === 'published' ? 'is-published' : ''}>
                    {workflow.status === 'published' ? `已发布 v${workflow.publishedVersion ?? workflow.version}` : '草稿'}
                  </em>
                  <span className="tf-num">{workflow.nodes.length} 节点</span>
                  {latest !== undefined && <span className={`tf-wf-row__run is-${latest.status}`}>{RUN_LABEL[latest.status] ?? latest.status}</span>}
                </span>
              </span>
            </button>
          )
        })}
        {!isCollapsed && filtered.length === 0 && (
          <div className="tf-wf-rail__empty">
            <StudioIcon name="search" size={16} />
            <p>{workflows.length === 0 ? '这个账户还没有流程' : '没有匹配的流程'}</p>
          </div>
        )}
      </div>

      <footer className="tf-wf-rail__foot">
        <span>{workflows.length} 个流程</span>
        <span>本地自动保存</span>
      </footer>
    </section>
  )
}
