import { Handle, Position, type NodeProps } from '@xyflow/react'
import {
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import type { StepKind } from '../../shared/types'
import type { StepFlowNode } from '../editor/graph'
import { STEP_KINDS, stepKindLabel } from '../step-kinds'
import { stepStatusLabel } from './RunStatusPill'
import { StepEditingContext } from './step-editing'

export function StepNodeCard({ id, data, selected }: NodeProps<StepFlowNode>) {
  const { editable, updateNode } = useContext(StepEditingContext)
  const [editing, setEditing] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const titleRef = useRef<HTMLInputElement | null>(null)
  const run = data.run

  useEffect(() => {
    if (!editable) setEditing(false)
  }, [editable])

  useEffect(() => {
    if (!editing) return
    titleRef.current?.focus()
    titleRef.current?.select()
  }, [editing])

  useEffect(() => {
    if (!editing) return
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (cardRef.current?.contains(target) === true) return
      setEditing(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [editing])

  const startEditing = (event: ReactMouseEvent<HTMLDivElement>): void => {
    if (!editable) return
    event.preventDefault()
    event.stopPropagation()
    setEditing(true)
  }

  const finishEditing = (): void => setEditing(false)

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    finishEditing()
  }

  const onTitleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>): void => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    event.stopPropagation()
    finishEditing()
  }

  const onDescriptionKeyDown = (
    event: ReactKeyboardEvent<HTMLTextAreaElement>,
  ): void => {
    if (event.key !== 'Enter' || (!event.metaKey && !event.ctrlKey)) return
    event.preventDefault()
    event.stopPropagation()
    finishEditing()
  }

  return (
    <div
      ref={cardRef}
      className={`tf-node tf-node--${data.kind}${editing ? ' tf-node--editing nodrag' : ''}`}
      data-selected={selected ? 'true' : undefined}
      data-editable={editable ? 'true' : undefined}
      data-run-status={run?.status}
      data-run-current={run?.current ? 'true' : undefined}
      title={editable && !editing ? '双击编辑卡片文字' : undefined}
      onDoubleClick={startEditing}
      onKeyDown={onKeyDown}
      onBlur={event => {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        if (editing) finishEditing()
      }}
    >
      <Handle type="target" position={Position.Top} className="tf-node__handle" />
      <div className="tf-node__head">
        {editing ? (
          <select
            className="tf-node__kind-select nodrag nowheel"
            value={data.kind}
            aria-label="步骤类型"
            onChange={event => updateNode(id, { kind: event.target.value as StepKind })}
          >
            {STEP_KINDS.map(item => (
              <option key={item.kind} value={item.kind}>{item.label}</option>
            ))}
          </select>
        ) : (
          <span className="tf-node__kind">{stepKindLabel(data.kind)}</span>
        )}
        {run !== undefined ? (
          <span className={`tf-node__run tf-node__run--${run.status}`}>
            <i aria-hidden="true" />
            {stepStatusLabel(run.status)}
            {run.status === 'running' && run.progress !== undefined ? (
              <b className="tf-num">{run.progress}%</b>
            ) : null}
          </span>
        ) : data.requirement.trim() !== '' ? (
          <span className="tf-node__req-dot" title="已填写需求" />
        ) : null}
      </div>

      {editing ? (
        <>
          <input
            ref={titleRef}
            className="tf-node__title-input nodrag nowheel"
            value={data.title}
            maxLength={200}
            aria-label="步骤标题"
            placeholder="步骤标题"
            onChange={event => updateNode(id, { title: event.target.value })}
            onKeyDown={onTitleKeyDown}
          />
          <textarea
            className="tf-node__desc-input nodrag nowheel"
            value={data.description}
            maxLength={2000}
            rows={2}
            aria-label="步骤说明"
            placeholder="这一步做什么，交付物是什么"
            onChange={event => updateNode(id, { description: event.target.value })}
            onKeyDown={onDescriptionKeyDown}
          />
          <div className="tf-node__edit-foot">
            <span>点击卡片外完成</span>
            <button
              type="button"
              className="tf-node__edit-done nodrag"
              onClick={finishEditing}
            >
              完成
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="tf-node__title">{data.title.trim() || '未命名步骤'}</div>
          {data.description.trim() !== '' ? (
            <div className="tf-node__desc">{data.description}</div>
          ) : null}
        </>
      )}

      {run?.status === 'running' ? (
        <div className="tf-node__progress" aria-hidden="true">
          <span style={{ width: `${run.progress ?? 0}%` }} />
        </div>
      ) : null}
      <Handle type="source" position={Position.Bottom} className="tf-node__handle" />
    </div>
  )
}
