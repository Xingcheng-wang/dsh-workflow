import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
} from 'react'
import {
  Background,
  BackgroundVariant,
  MarkerType,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type Connection,
  type Edge,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react'
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  NODE_TYPES,
  branchPortId,
  nodeTypeOf,
} from '../../../shared/studio-registry'
import { toolNodeType } from '../../../shared/studio-tools'
import {
  parseBranches,
  type CustomToolDefinition,
  type StudioEdge,
  type StudioNode,
  type StudioNodePosition,
  type StudioRun,
  type StudioWorkflow,
} from '../../../shared/studio'
import { STUDIO_ACCOUNT_DEMO_ID } from '../../../shared/studio-account'
import { StudioIcon } from './StudioIcon'
import { StudioEdgeLine } from './StudioEdgeLine'
import {
  StudioNodeCard,
  type StudioFlowNode,
} from './StudioNodeCard'

interface StudioCanvasProps {
  workflow: StudioWorkflow
  nodes: readonly StudioNode[]
  edges: readonly StudioEdge[]
  tools: readonly CustomToolDefinition[]
  accountId?: string
  selectedNodeId?: string
  focusNode?: { id: string; nonce: number }
  layoutNonce: number
  run?: StudioRun
  onSelectNode: (id: string | undefined) => void
  onAddNode: (typeId: string, position: StudioNodePosition) => void
  onMoveNode: (id: string, position: StudioNodePosition) => void
  onCommitMove: () => void
  onDeleteNode: (id: string) => void
  onDeleteEdge: (id: string) => void
  onConnect: (connection: Connection) => void
  onRenameNode: (id: string, title: string) => void
  onAutoLayout: () => void
  onToast: (message: string) => void
  onOpenRun: () => void
}

const NODE_TYPES_MAP = { studio: StudioNodeCard }
const EDGE_TYPES_MAP = { studio: StudioEdgeLine }

const CATEGORY_COLOR: Record<string, string> = {
  source: '#8a6a2f',
  control: '#35566b',
  action: '#4f6f63',
}

const RUN_STATUS_LABEL: Record<string, string> = {
  running: '运行中',
  'awaiting-human': '等待人工',
  'awaiting-event': '等待事件',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

interface QuickAddState {
  readonly screenX: number
  readonly screenY: number
  readonly flowX: number
  readonly flowY: number
  readonly left: number
  readonly top: number
}

export function StudioCanvas(props: StudioCanvasProps) {
  const {
    workflow, nodes, edges, tools, accountId, selectedNodeId, focusNode, layoutNonce, run,
    onSelectNode, onAddNode, onMoveNode, onCommitMove,
    onDeleteNode, onDeleteEdge, onConnect, onRenameNode, onAutoLayout, onToast, onOpenRun,
  } = props
  const { fitView, setViewport, setCenter, zoomIn, zoomOut, screenToFlowPosition } = useReactFlow()
  const [selectedEdgeId, setSelectedEdgeId] = useState<string>()
  const [quickAdd, setQuickAdd] = useState<QuickAddState>()
  const [quickQuery, setQuickQuery] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)
  const lastWorkflowRef = useRef<string | undefined>(undefined)
  const lastFocusRef = useRef<number | undefined>(undefined)
  const [nodeDims, setNodeDims] = useState<Record<string, { width: number; height: number }>>({})

  const flowNodes = useMemo<StudioFlowNode[]>(() => nodes.map(node => ({
    id: node.id,
    type: 'studio',
    position: node.position,
    selected: node.id === selectedNodeId,
    ...(nodeDims[node.id] === undefined ? {} : { measured: nodeDims[node.id] }),
    data: {
      node,
      ...(run?.nodes[node.id] === undefined ? {} : { runNode: run.nodes[node.id] }),
      onRename: onRenameNode,
      onOpen: onSelectNode,
    },
  })), [nodeDims, nodes, onRenameNode, onSelectNode, run, selectedNodeId])

  const runProgress = useMemo(() => {
    if (run === undefined) return undefined
    const entries = run.graph.nodes.map(node => ({ node, state: run.nodes[node.id] }))
    const done = entries.filter(entry => {
      const status = entry.state?.status
      return status === 'succeeded' || status === 'skipped'
        || status === 'failed' || status === 'cancelled'
    }).length
    const active = entries.find(entry => {
      const status = entry.state?.status
      return status === 'running' || status === 'awaiting-human' || status === 'awaiting-event'
    })
    const focus = active
      ?? entries.find(entry => entry.state?.status === 'failed')
      ?? [...entries].reverse().find(entry => entry.state?.status === 'succeeded')
    return {
      entries,
      done,
      total: entries.length,
      percent: entries.length === 0 ? 0 : Math.round(done / entries.length * 100),
      active,
      focus,
    }
  }, [run])

  const activeNodeId = runProgress?.active?.node.id

  const flowEdges = useMemo<Edge[]>(() => {
    const labels = new Map<string, string>()
    for (const node of nodes) {
      const branches = parseBranches(node.fields.branches)
      for (const branch of branches) {
        labels.set(`${node.id}:${branchPortId(branch.id)}`, branch.label)
      }
    }
    return edges.map(edge => {
      const state = run?.edgeStates[edge.id]
      const active = state === 'delivered'
        && run?.status === 'running'
        && activeNodeId !== undefined
        && edge.to === activeNodeId
      const done = state === 'delivered' && !active
      const dead = state === 'dead'
      return {
        id: edge.id,
        source: edge.from,
        target: edge.to,
        sourceHandle: edge.fromPort,
        targetHandle: 'in',
        type: 'studio',
        selected: edge.id === selectedEdgeId,
        animated: active,
        data: { active, done, dead },
        className: `tf-edge${active ? ' tf-edge--active' : ''}${done ? ' tf-edge--done' : ''}${dead ? ' tf-edge--dead' : ''}`,
        label: labels.get(`${edge.from}:${edge.fromPort}`),
        labelShowBg: true,
        labelBgPadding: [4, 2] as [number, number],
        labelBgBorderRadius: 3,
        markerEnd: { type: MarkerType.ArrowClosed, width: 11, height: 11, color: 'var(--tf-edge)' },
        style: dead
          ? { stroke: 'var(--tf-rule-strong)', strokeDasharray: '4 5', opacity: 0.42, strokeLinecap: 'round' }
          : active
            ? { stroke: 'var(--tf-run)', strokeWidth: 2, strokeLinecap: 'round' }
            : done
              ? { stroke: 'var(--tf-run-ok)', strokeWidth: 1.6, opacity: 0.78, strokeLinecap: 'round' }
              : { stroke: 'var(--tf-edge)', strokeWidth: 1.55, strokeLinecap: 'round' },
      } satisfies Edge
    })
  }, [activeNodeId, edges, nodes, run, selectedEdgeId])

  useEffect(() => {
    if (lastWorkflowRef.current === workflow.id) return
    lastWorkflowRef.current = workflow.id
    const timer = setTimeout(() => {
      void setViewport({ x: 56, y: 56, zoom: 0.72 })
    }, 90)
    return () => clearTimeout(timer)
  }, [setViewport, workflow.id])

  useEffect(() => {
    if (focusNode === undefined || lastFocusRef.current === focusNode.nonce) return
    lastFocusRef.current = focusNode.nonce
    const node = workflow.nodes.find(entry => entry.id === focusNode.id)
    if (node === undefined) return
    const timer = setTimeout(() => {
      void setCenter(node.position.x + 116, node.position.y + 45, { zoom: 0.85, duration: 280 })
    }, 60)
    return () => clearTimeout(timer)
  }, [focusNode, setCenter, workflow.nodes])

  useEffect(() => {
    if (layoutNonce === 0) return
    const timer = setTimeout(() => {
      void setViewport({ x: 56, y: 56, zoom: 0.72 })
    }, 70)
    return () => clearTimeout(timer)
  }, [layoutNonce, setViewport])

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      const target = event.target as HTMLElement | null
      if (target !== null && (target.tagName === 'INPUT'
        || target.tagName === 'TEXTAREA'
        || target.tagName === 'SELECT'
        || target.isContentEditable)) return
      if (event.key === 'Escape') {
        setQuickAdd(undefined)
        setSelectedEdgeId(undefined)
        onSelectNode(undefined)
        return
      }
      if (event.key !== 'Delete' && event.key !== 'Backspace') return
      if (selectedEdgeId !== undefined) {
        event.preventDefault()
        onDeleteEdge(selectedEdgeId)
        setSelectedEdgeId(undefined)
      } else if (selectedNodeId !== undefined) {
        event.preventDefault()
        onDeleteNode(selectedNodeId)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onDeleteEdge, onDeleteNode, onSelectNode, selectedEdgeId, selectedNodeId])

  const handleNodesChange = useCallback((changes: NodeChange<StudioFlowNode>[]) => {
    for (const change of changes) {
      if (change.type === 'position' && change.position !== undefined && change.dragging === true) {
        onMoveNode(change.id, change.position)
      } else if (change.type === 'dimensions' && change.dimensions !== undefined) {
        setNodeDims(current => {
          const previous = current[change.id]
          if (previous !== undefined
            && previous.width === change.dimensions?.width
            && previous.height === change.dimensions?.height) return current
          return {
            ...current,
            [change.id]: {
              width: change.dimensions?.width ?? 0,
              height: change.dimensions?.height ?? 0,
            },
          }
        })
      } else if (change.type === 'remove') {
        onDeleteNode(change.id)
      }
    }
  }, [onDeleteNode, onMoveNode])

  const handleEdgesChange = useCallback((changes: EdgeChange<Edge>[]) => {
    for (const change of changes) {
      if (change.type === 'remove') onDeleteEdge(change.id)
    }
  }, [onDeleteEdge])

  const validationMessage = (connection: Connection): string | undefined => {
    if (connection.source === null || connection.target === null) return '连线缺少端点'
    if (connection.source === connection.target) return '节点不能连接自身'
    const source = nodes.find(node => node.id === connection.source)
    const target = nodes.find(node => node.id === connection.target)
    if (source === undefined || target === undefined) return '节点不存在'
    const sourceType = nodeTypeOf(source)
    const targetType = nodeTypeOf(target)
    if (sourceType?.primitive === 'end') return '结束节点不能继续连线'
    if (targetType?.category === 'source') return '信源节点只能开始流程，不能作为目标'
    const incoming = edges.filter(edge => edge.to === target.id).length
    if (targetType?.id !== 'control.parallel' && incoming > 0) {
      return '普通节点只能有一个入口，请用并行网关汇聚'
    }
    if (sourceType?.id !== 'control.parallel') {
      const port = connection.sourceHandle ?? 'out'
      if (edges.some(edge => edge.from === source.id && edge.fromPort === port)) {
        return '这个出口已经有一条连线，请先删除旧连线'
      }
    }
    return undefined
  }

  const handleConnect = (connection: Connection): void => {
    const problem = validationMessage(connection)
    if (problem !== undefined) {
      onToast(problem)
      return
    }
    onConnect(connection)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault()
    const typeId = event.dataTransfer.getData('application/x-trade-flow-node')
    if (typeId === '') return
    const position = screenToFlowPosition({ x: event.clientX, y: event.clientY })
    onAddNode(typeId, { x: position.x - 116, y: position.y - 42 })
  }

  const handleDoubleClick = (event: MouseEvent<HTMLDivElement>): void => {
    const target = event.target as HTMLElement
    if (!target.classList.contains('react-flow__pane')) return
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (rect === undefined) return
    const position = screenToFlowPosition({ x: event.clientX, y: event.clientY })
    const left = Math.max(12, Math.min(event.clientX - rect.left, rect.width - 300))
    const top = Math.max(12, Math.min(event.clientY - rect.top, rect.height - 380))
    setQuickAdd({
      screenX: event.clientX,
      screenY: event.clientY,
      flowX: position.x,
      flowY: position.y,
      left,
      top,
    })
    setQuickQuery('')
  }

  const tradeAllowed = accountId === STUDIO_ACCOUNT_DEMO_ID
  const allNodeTypes = [
    ...NODE_TYPES.filter(type => type.trade !== true || tradeAllowed),
    ...tools.map(toolNodeType),
  ]
  const quickItems = allNodeTypes.filter(type => type.available !== false
    && (quickQuery.trim() === ''
      || `${type.label} ${type.description}`.toLowerCase().includes(quickQuery.trim().toLowerCase())))

  return (
    <div
      ref={wrapperRef}
      className="tf-canvas"
      onDragOver={event => {
        event.preventDefault()
        event.dataTransfer.dropEffect = 'copy'
      }}
      onDrop={handleDrop}
      onDoubleClick={handleDoubleClick}
    >
      {run !== undefined && runProgress !== undefined && (
        <div
          className={`tf-canvas-hud is-${run.status}`}
          role="status"
          aria-live="polite"
          onDoubleClick={event => event.stopPropagation()}
        >
          <button
            type="button"
            className="tf-canvas-hud__main"
            title="点击定位当前节点"
            onClick={() => {
              const node = runProgress.focus?.node
              if (node === undefined) {
                void fitView({ padding: 0.16, duration: 320, maxZoom: 1 })
                return
              }
              void setCenter(node.position.x + 116, node.position.y + 45, {
                zoom: 0.9,
                duration: 360,
              })
            }}
          >
            <span className="tf-canvas-hud__beacon" />
            <span className="tf-canvas-hud__copy">
              <em>{RUN_STATUS_LABEL[run.status] ?? run.status}</em>
              <strong>
                {runProgress.active?.node.title
                  ?? (run.status === 'completed' ? '全部节点已完成' : '等待下一步')}
              </strong>
            </span>
            <span className="tf-canvas-hud__count tf-num">
              {runProgress.done}/{runProgress.total}
            </span>
          </button>
          <div className="tf-canvas-hud__track" aria-hidden="true">
            <span style={{ width: `${runProgress.percent}%` }} />
          </div>
        </div>
      )}

      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={NODE_TYPES_MAP}
        edgeTypes={EDGE_TYPES_MAP}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onNodeClick={(_event, node) => {
          setSelectedEdgeId(undefined)
          onSelectNode(node.id)
        }}
        onNodeDoubleClick={(_event, node) => onSelectNode(node.id)}
        onEdgeClick={(_event, edge) => {
          setSelectedEdgeId(edge.id)
          onSelectNode(undefined)
        }}
        onPaneClick={() => {
          setSelectedEdgeId(undefined)
          onSelectNode(undefined)
          setQuickAdd(undefined)
        }}
        onNodeDragStop={() => onCommitMove()}
        onConnect={handleConnect}
        deleteKeyCode={null}
        multiSelectionKeyCode={null}
        zoomOnDoubleClick={false}
        nodesDraggable
        nodesConnectable
        elementsSelectable
        minZoom={0.25}
        maxZoom={1.7}
        defaultViewport={{ x: 56, y: 56, zoom: 0.72 }}
        connectionLineStyle={{ stroke: 'var(--tf-run)', strokeWidth: 1.6, strokeDasharray: '5 3' }}
        proOptions={{ hideAttribution: false }}
        className="tf-canvas__flow"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.15}
          color="var(--tf-canvas-dot)"
        />
        <MiniMap
          pannable
          zoomable
          position="bottom-right"
          className="tf-canvas__minimap"
          nodeColor={node => {
            const data = node.data as { node?: StudioNode } | undefined
            const type = data?.node === undefined ? undefined : nodeTypeOf(data.node)
            return type === undefined ? '#8d9992' : CATEGORY_COLOR[type.category]
          }}
          nodeStrokeWidth={2}
          maskColor="rgba(18, 23, 26, 0.09)"
        />
      </ReactFlow>

      <div className="tf-canvas__tools" role="toolbar" aria-label="画布工具">
        <button type="button" onClick={() => void fitView({ padding: 0.16, duration: 320, maxZoom: 1 })} title="适应画布" aria-label="适应画布">
          <StudioIcon name="fit" size={15} />
        </button>
        <button type="button" onClick={() => void zoomIn({ duration: 180 })} title="放大" aria-label="放大">
          <StudioIcon name="zoomIn" size={15} />
        </button>
        <button type="button" onClick={() => void zoomOut({ duration: 180 })} title="缩小" aria-label="缩小">
          <StudioIcon name="zoomOut" size={15} />
        </button>
        <span className="tf-canvas__tool-sep" />
        <button type="button" onClick={onAutoLayout} title="按结构排布" aria-label="按结构排布">
          <StudioIcon name="branch" size={15} />
        </button>
        <button type="button" onClick={onOpenRun} title="运行面板" aria-label="运行面板">
          <StudioIcon name="inbox" size={15} />
        </button>
      </div>

      <div className="tf-canvas__legend">
        <span><i className="is-source" />信源</span>
        <span><i className="is-control" />控制</span>
        <span><i className="is-action" />动作</span>
        <em>双击空白处快速添加</em>
      </div>

      {quickAdd !== undefined && (
        <div
          className="tf-quickadd"
          style={{ left: quickAdd.left, top: quickAdd.top } as CSSProperties}
          onDoubleClick={event => event.stopPropagation()}
        >
          <header>
            <div>
              <span className="tf-quickadd__eyebrow">Quick add</span>
              <strong>在画布上添加节点</strong>
            </div>
            <button type="button" onClick={() => setQuickAdd(undefined)} aria-label="关闭">
              <StudioIcon name="close" size={14} />
            </button>
          </header>
          <label className="tf-quickadd__search">
            <StudioIcon name="search" size={13} />
            <input
              autoFocus
              value={quickQuery}
              onChange={event => setQuickQuery(event.target.value)}
              placeholder="输入节点名称"
              onKeyDown={event => {
                if (event.key === 'Escape') setQuickAdd(undefined)
              }}
            />
          </label>
          <div className="tf-quickadd__list">
            {CATEGORY_ORDER.map(category => {
              const items = quickItems.filter(type => type.category === category)
              if (items.length === 0) return null
              return (
                <div key={category} className="tf-quickadd__group">
                  <div className="tf-quickadd__group-title" style={{ color: CATEGORY_META[category].accent }}>
                    {CATEGORY_META[category].label}
                  </div>
                  {items.map(type => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => {
                        onAddNode(type.id, { x: quickAdd.flowX - 116, y: quickAdd.flowY - 42 })
                        setQuickAdd(undefined)
                      }}
                    >
                      <StudioIcon name={type.icon} size={14} />
                      <span>{type.label}</span>
                      {type.customTool === true && <em>工具</em>}
                      {type.customTool !== true && type.trade === true && <em>内置</em>}
                    </button>
                  ))}
                </div>
              )
            })}
            {quickItems.length === 0 && <p className="tf-quickadd__empty">没有匹配节点</p>}
          </div>
        </div>
      )}
    </div>
  )
}
