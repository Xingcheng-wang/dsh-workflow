import type { RunStatus } from '../../shared/types'

interface RunControlsProps {
  status?: RunStatus
  hasPublished: boolean
  busy?: boolean
  compact?: boolean
  pauseRequested?: boolean
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onCancel: () => void
}

export function RunControls({
  status,
  hasPublished,
  busy = false,
  compact = false,
  pauseRequested = false,
  onStart,
  onPause,
  onResume,
  onCancel,
}: RunControlsProps) {
  const className = `tf-run-controls${compact ? ' tf-run-controls--compact' : ''}`
  const startButton = (
    <button
      type="button"
      className="tf-button tf-button--primary"
      onClick={onStart}
      disabled={busy || !hasPublished}
      title={hasPublished ? undefined : '先发布流程，才能运行'}
    >
      {status === undefined ? '开始运行' : '重新运行'}
    </button>
  )

  if (status === undefined) {
    return (
      <div className={className}>
        {startButton}
        {hasPublished ? null : <span className="tf-run-controls__hint">流程尚未发布</span>}
      </div>
    )
  }

  if (status === 'completed' || status === 'failed' || status === 'cancelled') {
    return <div className={className}>{startButton}</div>
  }

  if (status === 'running' || status === 'queued') {
    return (
      <div className={className}>
        <button
          type="button"
          className="tf-button"
          onClick={onPause}
          disabled={busy || status === 'queued' || pauseRequested}
        >
          {pauseRequested ? '暂停中…' : '暂停'}
        </button>
        <button
          type="button"
          className="tf-button tf-button--danger"
          onClick={onCancel}
          disabled={busy}
        >
          取消
        </button>
      </div>
    )
  }

  return (
    <div className={className}>
      <button
        type="button"
        className="tf-button tf-button--primary"
        onClick={onResume}
        disabled={busy}
      >
        继续运行
      </button>
      <button
        type="button"
        className="tf-button tf-button--danger"
        onClick={onCancel}
        disabled={busy}
      >
        取消
      </button>
    </div>
  )
}
