import type { StudioRun, StudioRunStatus } from '../../../shared/studio'
import { StudioIcon } from './StudioIcon'

interface RunProgressProps {
  run: StudioRun
  onOpenRun: () => void
  onSelectNode: (id: string) => void
}

const RUN_LABEL: Record<StudioRunStatus, string> = {
  running: '运行中',
  'awaiting-human': '等待人工',
  'awaiting-event': '等待事件',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

const NODE_LABEL: Record<string, string> = {
  pending: '待执行',
  running: '执行中',
  'awaiting-human': '待人工',
  'awaiting-event': '待事件',
  succeeded: '完成',
  failed: '失败',
  skipped: '跳过',
  cancelled: '取消',
}

export function RunProgress({ run, onOpenRun, onSelectNode }: RunProgressProps) {
  const entries = run.graph.nodes.map(node => ({
    node,
    state: run.nodes[node.id],
  }))
  const done = entries.filter(entry => {
    const status = entry.state?.status
    return status === 'succeeded' || status === 'skipped' || status === 'failed' || status === 'cancelled'
  }).length
  const total = entries.length
  const percent = total === 0 ? 0 : Math.round(done / total * 100)
  const active = entries.find(entry => {
    const status = entry.state?.status
    return status === 'running' || status === 'awaiting-human' || status === 'awaiting-event'
  })
  const current = active?.node.title
    ?? (run.status === 'completed' ? '全部节点已完成' : '等待下一步')

  return (
    <section className={`tf-run-progress is-${run.status}`} aria-label="运行进度">
      <button type="button" className="tf-run-progress__summary" onClick={onOpenRun}>
        <span className="tf-run-progress__beacon" />
        <strong>{RUN_LABEL[run.status]}</strong>
        <span className="tf-run-progress__current">
          <StudioIcon name="branch" size={12} />
          {current}
        </span>
        <span className="tf-run-progress__count tf-num">
          {done}/{total} · {percent}%
        </span>
        <StudioIcon name="chevron" size={13} />
      </button>
      <div className="tf-run-progress__track" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="tf-run-progress__steps" role="list">
        {entries.map(entry => {
          const status = entry.state?.status ?? 'pending'
          return (
            <button
              key={entry.node.id}
              type="button"
              role="listitem"
              className={`tf-run-step is-${status}${entry.node.id === active?.node.id ? ' is-current' : ''}`}
              title={`${entry.node.title}：${NODE_LABEL[status] ?? status}`}
              aria-current={entry.node.id === active?.node.id ? 'step' : undefined}
              onClick={() => onSelectNode(entry.node.id)}
            >
              <span className="tf-run-step__dot" />
              <span className="tf-run-step__name">{entry.node.title}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
