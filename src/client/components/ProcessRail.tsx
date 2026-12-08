import { useRef } from 'react'
import type { ProcessRecord, ProcessStatus } from '../../shared/types'
import { describeError } from '../data/errors'
import type { LoadState } from '../data/useWorkbench'
import { StatusPill } from './StatusPill'

interface ProcessRailProps {
  state: LoadState
  selectedId: string | undefined
  onSelect: (id: string) => void
  onCreate: () => void
  onRetry: () => void
  onPin: (id: string, pinned: boolean) => void
  onImportFile: (file: File) => void
  importing: boolean
  createDisabled: boolean
  importDisabled: boolean
  error?: string
  onClearError?: () => void
}

const GROUPS: ReadonlyArray<{ status: ProcessStatus; label: string }> = [
  { status: 'draft', label: '草稿' },
  { status: 'published', label: '已发布' },
  { status: 'archived', label: '已归档' },
]

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
})

function formatDate(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

function RailSkeleton() {
  return (
    <div className="tf-rail__skeleton" aria-hidden="true">
      <span className="tf-skeleton" />
      <span className="tf-skeleton" />
      <span className="tf-skeleton" />
    </div>
  )
}

export function ProcessRail({
  state,
  selectedId,
  onSelect,
  onCreate,
  onRetry,
  onPin,
  onImportFile,
  importing,
  createDisabled,
  importDisabled,
  error,
  onClearError,
}: ProcessRailProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const ready = state.status === 'ready'
  const processes = ready ? state.data.processes : []
  const pinned = processes.filter(process => process.pinned)

  const renderRows = (items: readonly ProcessRecord[]) => (
    <ul>
      {items.map(process => {
        const active = process.id === selectedId
        return (
          <li key={process.id} className="tf-process-row">
            <button
              type="button"
              className={`tf-process${active ? ' tf-process--on' : ''}`}
              aria-current={active ? 'true' : undefined}
              onClick={() => onSelect(process.id)}
            >
              <span className="tf-process__name">{process.name}</span>
              <span className="tf-process__meta">
                <StatusPill status={process.status} />
                <span className="tf-num">{process.nodes.length} 步</span>
                <time dateTime={process.updatedAt}>{formatDate(process.updatedAt)}</time>
              </span>
            </button>
            <button
              type="button"
              className={`tf-process__pin${process.pinned ? ' tf-process__pin--on' : ''}`}
              aria-label={process.pinned ? `取消置顶 ${process.name}` : `置顶 ${process.name}`}
              title={process.pinned ? '取消置顶' : '置顶'}
              onClick={() => onPin(process.id, !process.pinned)}
            >
              {process.pinned ? '★' : '☆'}
            </button>
          </li>
        )
      })}
    </ul>
  )

  return (
    <aside className="tf-rail" aria-label="流程库" data-tour="rail">
      <div className="tf-rail__head">
        <div>
          <div className="tf-rail__title">流程库</div>
          <div className="tf-rail__count tf-num">
            {ready ? `${processes.length} 个流程` : '—'}
          </div>
        </div>
        <button
          type="button"
          className="tf-rail__new"
          onClick={onCreate}
          disabled={createDisabled}
          title={createDisabled ? '请先保存当前修改' : undefined}
        >
          新建
        </button>
      </div>

      {error !== undefined ? (
        <div className="tf-rail__error" role="alert">
          <p>{error}</p>
          {onClearError !== undefined ? (
            <button type="button" className="tf-rail__retry" onClick={onClearError}>
              关闭
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="tf-rail__body">
        {state.status === 'loading' ? <RailSkeleton /> : null}

        {state.status === 'error' ? (
          <div className="tf-rail__error" role="alert">
            <p>{describeError(state.code)}</p>
            <button type="button" className="tf-rail__retry" onClick={onRetry}>
              重试
            </button>
          </div>
        ) : null}

        {ready && processes.length === 0 ? (
          <div className="tf-rail__empty">
            <p>还没有流程。</p>
            <p>新建一个，开始整理你的贸易步骤。</p>
            <button
              type="button"
              className="tf-rail__retry"
              onClick={onCreate}
              disabled={createDisabled}
            >
              新建流程
            </button>
          </div>
        ) : null}

        {ready && pinned.length > 0 ? (
          <section className="tf-rail__group" aria-label="置顶">
            <div className="tf-rail__group-title tf-rail__group-title--pin">
              <span>置顶</span>
              <span className="tf-num">{pinned.length}</span>
            </div>
            {renderRows(pinned)}
          </section>
        ) : null}

        {ready
          ? GROUPS.map(group => {
              const items = processes.filter(process =>
                process.status === group.status && !process.pinned)
              if (items.length === 0) return null
              return (
                <section key={group.status} className="tf-rail__group" aria-label={group.label}>
                  <div className="tf-rail__group-title">
                    <span>{group.label}</span>
                    <span className="tf-num">{items.length}</span>
                  </div>
                  {renderRows(items)}
                </section>
              )
            })
          : null}
      </div>

      <footer className="tf-rail__foot">
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="tf-rail__file"
          onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file !== undefined) onImportFile(file)
          }}
        />
        <button
          type="button"
          className="tf-rail__import"
          disabled={importDisabled || importing}
          title={importDisabled ? '请先保存当前修改' : '导入本站导出的 JSON'}
          onClick={() => fileRef.current?.click()}
        >
          {importing ? '导入中…' : '导入 JSON'}
        </button>
        <span>仅导入本站导出的文件</span>
      </footer>
    </aside>
  )
}
