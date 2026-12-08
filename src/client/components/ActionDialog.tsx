import { useEffect, useId, useRef, useState } from 'react'
import { describeFailure } from '../data/errors'

export interface DialogAction {
  readonly label: string
  readonly kind?: 'primary' | 'danger' | 'neutral'
  readonly run: () => void | boolean | Promise<void | boolean>
}

interface ActionDialogProps {
  title: string
  message: string
  details?: readonly string[]
  actions: readonly DialogAction[]
  onCancel: () => void
}

export function ActionDialog({
  title,
  message,
  details,
  actions,
  onCancel,
}: ActionDialogProps) {
  const titleId = useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string>()
  const primaryRef = useRef<HTMLButtonElement>(null)
  const invokerRef = useRef<HTMLElement | null>(
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null,
  )

  useEffect(() => {
    primaryRef.current?.focus()
    return () => {
      invokerRef.current?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && !pending) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel, pending])

  const run = async (action: DialogAction): Promise<void> => {
    setPending(true)
    setError(undefined)
    try {
      const result = await action.run()
      if (result !== false) onCancel()
    } catch (cause) {
      setError(cause instanceof Error && cause.message !== ''
        ? cause.message
        : describeFailure(cause))
    } finally {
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
        className="tf-dialog tf-dialog--action"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="tf-dialog__head">
          <div>
            <div className="tf-dialog__eyebrow">流程工作台</div>
            <h2 id={titleId}>{title}</h2>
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

        <p className="tf-dialog__message">{message}</p>

        {details !== undefined && details.length > 0 ? (
          <ul className="tf-dialog__details">
            {details.map(detail => <li key={detail}>{detail}</li>)}
          </ul>
        ) : null}

        {error !== undefined ? (
          <p className="tf-form-error" role="alert">{error}</p>
        ) : null}

        <div className="tf-dialog__actions">
          {actions.map((action, index) => (
            <button
              key={action.label}
              ref={index === actions.length - 1 ? primaryRef : undefined}
              type="button"
              className={action.kind === 'danger'
                ? 'tf-button tf-button--danger'
                : action.kind === 'primary'
                  ? 'tf-button tf-button--primary'
                  : 'tf-button'}
              onClick={() => void run(action)}
              disabled={pending}
            >
              {pending && index === actions.length - 1 ? '处理中…' : action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
