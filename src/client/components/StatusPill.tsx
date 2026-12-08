import type { ProcessStatus } from '../../shared/types'

const LABELS: Record<ProcessStatus, string> = {
  draft: '草稿',
  published: '已发布',
  archived: '已归档',
}

const HINTS: Record<ProcessStatus, string> = {
  draft: '可编辑的当前草稿',
  published: '已发布快照，画布只读；继续编辑会生成新草稿',
  archived: '已归档，不再出现在日常流程库中',
}

export function StatusPill({ status }: { status: ProcessStatus }) {
  return (
    <span
      className={`tf-status tf-status--${status}`}
      title={HINTS[status]}
    >
      {LABELS[status]}
    </span>
  )
}

export function StatusStamp({ status }: { status: ProcessStatus }) {
  return (
    <span
      className={`tf-stamp tf-stamp--${status}`}
      aria-label={`状态：${LABELS[status]}`}
      title={HINTS[status]}
    >
      {LABELS[status]}
    </span>
  )
}
