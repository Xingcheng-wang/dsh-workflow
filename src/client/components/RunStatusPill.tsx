import type {
  RunStatus,
  StepStatus,
} from '../../shared/types'

const RUN_LABELS: Record<RunStatus, string> = {
  queued: '排队中',
  running: '运行中',
  paused: '已暂停',
  interrupted: '已中断',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

const STEP_LABELS: Record<StepStatus, string> = {
  pending: '待执行',
  running: '执行中',
  'awaiting-input': '等待输入',
  succeeded: '已完成',
  failed: '失败',
  skipped: '已跳过',
}

const RUN_HINTS: Record<RunStatus, string> = {
  queued: '等待运行资源',
  running: '正在按步骤执行',
  paused: '已在步骤边界暂停，可继续',
  interrupted: '运行被中断，可从第一个未完成步骤恢复',
  completed: '全部步骤已完成',
  failed: '运行失败，后续步骤已跳过',
  cancelled: '运行已取消，未完成步骤已跳过',
}

const STEP_HINTS: Record<StepStatus, string> = {
  pending: '等待前序步骤完成',
  running: '正在执行当前步骤',
  'awaiting-input': '等待人工输入或外部进展',
  succeeded: '当前步骤已完成',
  failed: '当前步骤执行失败',
  skipped: '当前步骤已跳过',
}

export function runStatusLabel(status: RunStatus): string {
  return RUN_LABELS[status]
}

export function stepStatusLabel(status: StepStatus): string {
  return STEP_LABELS[status]
}

export function RunStatusPill({
  status,
  progress,
}: {
  status: RunStatus
  progress?: number
}) {
  return (
    <span
      className={`tf-run-pill tf-run-pill--${status}`}
      data-status={status}
      title={RUN_HINTS[status]}
    >
      <i aria-hidden="true" />
      {RUN_LABELS[status]}
      {progress === undefined ? null : <b className="tf-num">{progress}%</b>}
    </span>
  )
}

export function RunStatusStamp({
  status,
  label,
}: {
  status: RunStatus
  label?: string
}) {
  return (
    <span
      className={`tf-run-stamp tf-run-stamp--${status}`}
      aria-label={`运行状态：${RUN_LABELS[status]}`}
      title={RUN_HINTS[status]}
    >
      <i aria-hidden="true" />
      <span>
        <small>运行状态</small>
        <strong>{label ?? RUN_LABELS[status]}</strong>
      </span>
    </span>
  )
}

export function StepStatusBadge({
  status,
  progress,
}: {
  status: StepStatus
  progress?: number
}) {
  return (
    <span
      className={`tf-step-status tf-step-status--${status}`}
      data-status={status}
      title={STEP_HINTS[status]}
      aria-label={`步骤状态：${STEP_LABELS[status]}`}
    >
      <i aria-hidden="true" />
      {STEP_LABELS[status]}
      {progress === undefined || status !== 'running' ? null : (
        <b className="tf-num">{progress}%</b>
      )}
    </span>
  )
}
