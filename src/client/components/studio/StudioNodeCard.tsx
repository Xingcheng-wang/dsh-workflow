import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import {
  nodeTypeOf,
  portsForNode,
  summarizeNode,
} from '../../../shared/studio-registry'
import {
  parseBranches,
  type StudioNode,
  type StudioRunNode,
} from '../../../shared/studio'
import { StudioIcon } from './StudioIcon'

export interface StudioFlowNodeData extends Record<string, unknown> {
  node: StudioNode
  runNode?: StudioRunNode
  onRename: (id: string, title: string) => void
  onOpen: (id: string) => void
}

export type StudioFlowNode = Node<StudioFlowNodeData, 'studio'>

const STATUS_LABEL: Record<string, string> = {
  pending: '待执行',
  running: '执行中',
  'awaiting-human': '待人工',
  'awaiting-event': '待事件',
  succeeded: '已完成',
  failed: '失败',
  skipped: '已跳过',
  cancelled: '已取消',
}

const BRANCH_ROW_START = 86
const BRANCH_ROW_HEIGHT = 25

export function StudioNodeCard({ data, selected }: NodeProps<StudioFlowNode>) {
  const { node, runNode, onRename, onOpen } = data
  const type = nodeTypeOf(node)
  const ports = portsForNode(node)
  const branches = parseBranches(node.fields.branches)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(node.title)
  const inputRef = useRef<HTMLInputElement>(null)
  const status = runNode?.status

  useEffect(() => {
    setTitle(node.title)
  }, [node.title])

  useEffect(() => {
    if (!editing) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [editing])

  const commit = () => {
    const next = title.trim()
    setEditing(false)
    if (next !== '' && next !== node.title) onRename(node.id, next.slice(0, 160))
    else setTitle(node.title)
  }

  if (type === undefined) {
    return (
      <div className="tf-node-card tf-node-card--broken">
        <span>未知节点：{node.typeId}</span>
      </div>
    )
  }

  const statusClass = status === undefined ? '' : ` is-run-${status}`
  const selectedClass = selected ? ' is-selected' : ''
  const plannedClass = type.available === false ? ' is-planned' : ''
  const branchHeight = branches.length * BRANCH_ROW_HEIGHT
  const minHeight = branches.length > 0 ? 92 + branchHeight : 0

  return (
    <article
      className={`tf-node-card${selectedClass}${statusClass}${plannedClass}`}
      style={{
        '--tf-node-accent': type.accent,
        ...(minHeight > 0 ? { minHeight } : {}),
      } as CSSProperties}
      data-node-id={node.id}
      data-status={status ?? 'idle'}
      onDoubleClick={event => {
        if (!editing) {
          event.stopPropagation()
          onOpen(node.id)
        }
      }}
    >
      <span className="tf-node-card__accent" />
      {ports.inputs.length > 0 && (
        <Handle
          type="target"
          position={Position.Left}
          id="in"
          className="tf-node-handle tf-node-handle--in"
        />
      )}
      {ports.outputs.map((port, index) => {
        const top = branches.length > 0
          ? BRANCH_ROW_START + index * BRANCH_ROW_HEIGHT + BRANCH_ROW_HEIGHT / 2
          : undefined
        return (
          <Handle
            key={port.id}
            type="source"
            position={Position.Right}
            id={port.id}
            className="tf-node-handle tf-node-handle--out"
            style={top === undefined ? undefined : { top }}
          />
        )
      })}

      <header className="tf-node-card__head">
        <span className="tf-node-card__icon">
          <StudioIcon name={type.icon} size={16} />
        </span>
        <span className="tf-node-card__kind">{type.label}</span>
        {type.customTool === true && <span className="tf-node-card__trade">工具</span>}
        {type.customTool !== true && type.trade === true && <span className="tf-node-card__trade">内置</span>}
        {status !== undefined && status !== 'pending' && (
          <span className={`tf-node-card__status tf-node-card__status--${status}`}>
            <i />
            {STATUS_LABEL[status] ?? status}
          </span>
        )}
      </header>

      {editing ? (
        <input
          ref={inputRef}
          className="tf-node-card__title-input nodrag"
          value={title}
          maxLength={160}
          onChange={event => setTitle(event.target.value)}
          onBlur={commit}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit()
            } else if (event.key === 'Escape') {
              event.preventDefault()
              setTitle(node.title)
              setEditing(false)
            }
          }}
          onDoubleClick={event => event.stopPropagation()}
        />
      ) : (
        <h3
          className="tf-node-card__title"
          title="双击编辑标题"
          onDoubleClick={event => {
            event.stopPropagation()
            event.preventDefault()
            setEditing(true)
          }}
        >
          {node.title}
        </h3>
      )}

      {branches.length > 0 ? (
        <div className="tf-node-card__branches">
          {branches.map(branch => (
            <div key={branch.id} className="tf-node-card__branch">
              <span className="tf-node-card__branch-dot" />
              <span className="tf-node-card__branch-label">{branch.label}</span>
              <span className="tf-node-card__branch-rule">
                {branch.isDefault === true
                  ? '默认'
                  : `${branch.field || '—'} ${operatorLabel(branch.operator)} ${branch.value}`}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="tf-node-card__summary">{summarizeNode(node)}</p>
      )}

      {status === 'running' && <span className="tf-node-card__pulse" aria-hidden="true" />}
      {status === 'awaiting-human' && <span className="tf-node-card__await" aria-hidden="true" />}
      {status === 'awaiting-event' && <span className="tf-node-card__await" aria-hidden="true" />}
    </article>
  )
}

function operatorLabel(operator: string): string {
  switch (operator) {
    case 'equals': return '='
    case 'not_equals': return '≠'
    case 'contains': return '包含'
    case 'gt': return '>'
    case 'gte': return '≥'
    case 'lt': return '<'
    case 'lte': return '≤'
    case 'exists': return '存在'
    default: return operator
  }
}
