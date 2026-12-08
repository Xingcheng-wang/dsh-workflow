import { useEffect, useMemo, useState } from 'react'
import { isRecord, type FormFieldDefinition, type StudioTaskDecision, type StudioTaskInboxItem } from '../../../shared/studio'
import { StudioIcon } from './StudioIcon'

interface TaskInboxProps {
  tasks: readonly StudioTaskInboxItem[]
  open: boolean
  onClose: () => void
  onDecide: (
    task: StudioTaskInboxItem,
    decision: StudioTaskDecision,
    values: Record<string, unknown>,
    note: string,
  ) => Promise<void>
}

function initialValues(form: readonly FormFieldDefinition[]): Record<string, string> {
  const values: Record<string, string> = {}
  for (const field of form) {
    values[field.key] = field.type === 'select' ? (field.options?.[0]?.value ?? '') : ''
  }
  return values
}

function isAgentQuestion(task: StudioTaskInboxItem): boolean {
  return isRecord(task.payload) && task.payload.kind === 'agent-question'
}

function formatPayload(value: unknown): { key: string; text: string }[] {
  if (typeof value !== 'object' || value === null) {
    return [{ key: 'value', text: formatValue(value) }]
  }
  return Object.entries(value as Record<string, unknown>)
    .slice(0, 10)
    .map(([key, entry]) => ({ key, text: formatValue(entry) }))
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'string') return value.length > 90 ? `${value.slice(0, 89)}…` : value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) return `${value.length} 项`
  return JSON.stringify(value).slice(0, 90)
}

function age(iso: string): string {
  const created = new Date(iso).getTime()
  if (Number.isNaN(created)) return ''
  const seconds = Math.max(0, Math.floor((Date.now() - created) / 1000))
  if (seconds < 60) return `${seconds} 秒前`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} 分钟前`
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)} 小时前`
  return `${Math.floor(seconds / 86_400)} 天前`
}

export function TaskInbox({ tasks, open, onClose, onDecide }: TaskInboxProps) {
  const [selectedId, setSelectedId] = useState<string>()
  const [values, setValues] = useState<Record<string, string>>({})
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState<StudioTaskDecision>()
  const [error, setError] = useState<string>()
  const [details, setDetails] = useState<readonly string[]>([])

  const selected = useMemo(() => {
    if (tasks.length === 0) return undefined
    return tasks.find(task => task.id === selectedId) ?? tasks[0]
  }, [selectedId, tasks])

  useEffect(() => {
    if (selected === undefined) {
      setValues({})
      setNote('')
      return
    }
    setValues(initialValues(selected.form))
    setNote('')
    setError(undefined)
    setDetails([])
  }, [selected?.id])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, open])

  if (!open) return null

  const decide = async (decision: StudioTaskDecision) => {
    if (selected === undefined || busy !== undefined) return
    const missing = selected.form
      .filter(field => field.required === true)
      .filter(field => (values[field.key] ?? '').trim() === '')
    if (missing.length > 0) {
      setError('还有必填项没有填写')
      setDetails(missing.map(field => field.label))
      return
    }
    const payload: Record<string, unknown> = {}
    for (const field of selected.form) {
      const raw = values[field.key] ?? ''
      if (raw.trim() === '') continue
      payload[field.key] = field.type === 'number' ? Number(raw) : raw
    }
    setBusy(decision)
    setError(undefined)
    setDetails([])
    try {
      await onDecide(selected, decision, payload, note)
      setSelectedId(undefined)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '提交失败')
      const maybeDetails = (cause as { details?: readonly string[] }).details
      if (maybeDetails !== undefined) setDetails(maybeDetails)
    } finally {
      setBusy(undefined)
    }
  }

  return (
    <div className="tf-inbox-overlay" role="presentation" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="tf-inbox" role="dialog" aria-modal="true" aria-label="人工收件箱">
        <header className="tf-inbox__head">
          <div>
            <div className="tf-inbox__eyebrow">Human in the loop</div>
            <h2>人工收件箱 <span className="tf-num">{tasks.length}</span></h2>
          </div>
          <button type="button" className="tf-icon-button" onClick={onClose} aria-label="关闭收件箱">
            <StudioIcon name="close" size={17} />
          </button>
        </header>

        {tasks.length === 0 ? (
          <div className="tf-inbox__empty">
            <span className="tf-inbox__empty-icon"><StudioIcon name="check" size={24} /></span>
            <h3>没有待处理的任务</h3>
            <p>运行流程后，需要人工填写或审批的节点会出现在这里。</p>
            <button type="button" className="tf-button" onClick={onClose}>返回画布</button>
          </div>
        ) : (
          <div className="tf-inbox__body">
            <aside className="tf-inbox__list">
              {tasks.map(task => (
                <button
                  key={task.id}
                  type="button"
                  className={`tf-inbox-item${task.id === selected?.id ? ' is-active' : ''}`}
                  onClick={() => setSelectedId(task.id)}
                >
                  <span className={`tf-inbox-item__mode is-${task.mode}`}>
                    <StudioIcon name={task.mode === 'approval' ? 'check' : 'user'} size={13} />
                  </span>
                  <span className="tf-inbox-item__body">
                    <span className="tf-inbox-item__title">{task.nodeTitle}</span>
                    <span className="tf-inbox-item__meta">
                      {task.workflowName}{isAgentQuestion(task) ? ' · Agent 提问' : ''}
                    </span>
                    <span className="tf-inbox-item__time">{age(task.createdAt)}</span>
                  </span>
                </button>
              ))}
            </aside>

            {selected !== undefined && (
              <div className="tf-inbox__detail">
                <div className="tf-inbox__detail-head">
                  <div>
                    <div className="tf-inbox__eyebrow">
                      {isAgentQuestion(selected) ? 'Agent question' : selected.mode === 'approval' ? 'Approval' : 'Input task'}
                      {' · '}{selected.workflowName}
                    </div>
                    <h3>{selected.nodeTitle}</h3>
                  </div>
                  <span className={`tf-task-mode tf-task-mode--${selected.mode}`}>
                    {isAgentQuestion(selected) ? '回答' : selected.mode === 'approval' ? '审批' : '填写'}
                  </span>
                </div>

                {selected.instructions.trim() !== '' && (
                  <p className="tf-inbox__instructions">{selected.instructions}</p>
                )}

                <div className="tf-inbox__scroll">
                  {formatPayload(selected.payload).length > 0 && (
                    <section className="tf-inbox__payload">
                      <div className="tf-inbox__payload-head">
                        <span>上游数据</span>
                        <details>
                          <summary>原始 JSON</summary>
                          <pre>{JSON.stringify(selected.payload, null, 2)}</pre>
                        </details>
                      </div>
                      <div className="tf-payload-grid">
                        {formatPayload(selected.payload).map(entry => (
                          <div key={entry.key}>
                            <span>{entry.key}</span>
                            <strong>{entry.text}</strong>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {selected.form.length > 0 && (
                    <section className="tf-inbox__form">
                      {selected.form.map(field => (
                        <TaskField
                          key={field.key}
                          field={field}
                          value={values[field.key] ?? ''}
                          onChange={value => setValues(current => ({ ...current, [field.key]: value }))}
                        />
                      ))}
                    </section>
                  )}

                  <label className="tf-field">
                    <span className="tf-field__label">
                      处理备注
                      <em>{selected.mode === 'approval' ? '可写审批意见' : '可选'}</em>
                    </span>
                    <textarea
                      className="tf-textarea"
                      rows={3}
                      value={note}
                      maxLength={4_000}
                      placeholder="写给下一位处理人看。"
                      onChange={event => setNote(event.target.value)}
                    />
                  </label>

                  {error !== undefined && (
                    <div className="tf-inbox__error" role="alert">
                      <StudioIcon name="alert" size={15} />
                      <div>
                        <strong>{error}</strong>
                        {details.length > 0 && <span>{details.join('、')}</span>}
                      </div>
                    </div>
                  )}
                </div>

                <footer className="tf-inbox__actions">
                  {selected.mode === 'approval' ? (
                    <>
                      <button
                        type="button"
                        className="tf-button tf-button--danger"
                        disabled={busy !== undefined}
                        onClick={() => void decide('rejected')}
                      >
                        {busy === 'rejected' ? '退回中…' : '退回修改'}
                      </button>
                      <button
                        type="button"
                        className="tf-button tf-button--primary"
                        disabled={busy !== undefined}
                        onClick={() => void decide('approved')}
                      >
                        <StudioIcon name="check" size={14} />
                        {busy === 'approved' ? '提交中…' : '批准通过'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="tf-button tf-button--primary"
                      disabled={busy !== undefined}
                      onClick={() => void decide('submitted')}
                    >
                      <StudioIcon name="check" size={14} />
                      {busy === 'submitted' ? '提交中…' : '提交任务'}
                    </button>
                  )}
                </footer>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

function TaskField({
  field,
  value,
  onChange,
}: {
  field: FormFieldDefinition
  value: string
  onChange: (value: string) => void
}) {
  const label = (
    <span className="tf-field__label">
      {field.label}
      {field.required === true && <em className="is-required">必填</em>}
    </span>
  )
  if (field.type === 'textarea') {
    return (
      <label className="tf-field">
        {label}
        <textarea
          className="tf-textarea"
          rows={3}
          value={value}
          placeholder={field.placeholder}
          onChange={event => onChange(event.target.value)}
        />
      </label>
    )
  }
  if (field.type === 'select') {
    return (
      <label className="tf-field">
        {label}
        <select className="tf-select" value={value} onChange={event => onChange(event.target.value)}>
          {(field.options ?? []).map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <label className="tf-field">
      {label}
      <input
        className="tf-input"
        type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
        value={value}
        placeholder={field.placeholder}
        onChange={event => onChange(event.target.value)}
      />
    </label>
  )
}
