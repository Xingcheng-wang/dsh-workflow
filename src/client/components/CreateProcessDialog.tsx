import { useEffect, useRef, useState, type FormEvent } from 'react'
import { describeFailure } from '../data/errors'

interface CreateProcessDialogProps {
  onCancel: () => void
  onSubmit: (input: { name: string; description?: string }) => Promise<void>
}

export function CreateProcessDialog({
  onCancel,
  onSubmit,
}: CreateProcessDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && !pending) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel, pending])

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length === 0) {
      setError('请填写流程名称。')
      return
    }
    if (trimmed.length > 200) {
      setError('流程名称最多 200 个字符。')
      return
    }

    setPending(true)
    setError(undefined)
    try {
      await onSubmit({
        name: trimmed,
        description: description.trim() || undefined,
      })
    } catch (cause) {
      setError(describeFailure(cause))
      setPending(false)
    }
  }

  return (
    <div
      className="tf-modal"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget && !pending) onCancel()
      }}
    >
      <div
        className="tf-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tf-create-title"
      >
        <form onSubmit={submit}>
          <div className="tf-dialog__head">
            <div>
              <div className="tf-dialog__eyebrow">新建流程</div>
              <h2 id="tf-create-title">给这段贸易业务一个名字</h2>
            </div>
            <button
              type="button"
              className="tf-icon-button"
              onClick={onCancel}
              disabled={pending}
              aria-label="关闭"
            >
              ×
            </button>
          </div>

          <label className="tf-field">
            <span>流程名称</span>
            <input
              ref={inputRef}
              value={name}
              onChange={event => setName(event.target.value)}
              maxLength={200}
              placeholder="例如：韩国海运整柜出口"
              disabled={pending}
            />
          </label>

          <label className="tf-field">
            <span>描述 <em>可选</em></span>
            <textarea
              value={description}
              onChange={event => setDescription(event.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="起运港、目的港、货物类型、现有做法……"
              disabled={pending}
            />
          </label>

          {error ? <p className="tf-form-error" role="alert">{error}</p> : null}

          <div className="tf-dialog__actions">
            <button type="button" className="tf-button" onClick={onCancel} disabled={pending}>
              取消
            </button>
            <button type="submit" className="tf-button tf-button--primary" disabled={pending}>
              {pending ? '创建中…' : '创建流程'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
