import {
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
  type OnSelectionChangeParams,
} from '@xyflow/react'
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { validateGraph } from '../../shared/process'
import type {
  Lane,
  NodePosition,
  ProcessEdge,
  ProcessRecord,
  StepKind,
  StepNode,
} from '../../shared/types'
import { ApiError } from '../data/api'
import { describeFailure } from '../data/errors'
import type { WorkbenchModel } from '../data/useWorkbench'
import {
  connectEdges,
  createStepNode,
  newEdgeId,
  newStepId,
  removeSelection,
  toFlowEdge,
  toFlowNode,
  toProcessEdge,
  toStepNode,
  type StepFlowNode,
  type StepNodeData,
} from './graph'
import {
  editorReducer,
  initialEditorMeta,
  type EditorMeta,
} from './editor-state'

export interface EditorNotice {
  readonly kind: 'error' | 'info'
  readonly message: string
  readonly details?: readonly string[]
}

export interface ProcessEditor {
  readonly meta: EditorMeta
  readonly nodes: StepFlowNode[]
  readonly edges: Edge[]
  readonly selectedNode: StepNode | undefined
  readonly selectedEdge: ProcessEdge | undefined
  readonly editable: boolean
  readonly locked: boolean
  readonly dirty: boolean
  readonly saving: boolean
  readonly notice: EditorNotice | null
  lastNotice(): EditorNotice | null
  addNode(kind: StepKind, position?: NodePosition): void
  updateNode(id: string, patch: Partial<StepNodeData>): void
  setMeta(patch: { name?: string; description?: string; lane?: Lane }): void
  onNodesChange(changes: NodeChange<StepFlowNode>[]): void
  onEdgesChange(changes: EdgeChange<Edge>[]): void
  onConnect(connection: Connection): void
  onSelectionChange(params: OnSelectionChangeParams<StepFlowNode, Edge>): void
  onNodesDelete(nodes: StepFlowNode[]): void
  onEdgesDelete(edges: Edge[]): void
  deleteSelection(): void
  clearSelection(): void
  save(): Promise<boolean>
  publish(): Promise<boolean>
  continueEditing(): Promise<boolean>
  pin(pinned: boolean): Promise<boolean>
  reload(): Promise<void>
  discard(): void
  clear(): void
  dismissRemote(): void
  clearNotice(): void
}

export function useProcessEditor(
  process: ProcessRecord | undefined,
  workbench: WorkbenchModel,
): ProcessEditor {
  const [meta, dispatch] = useReducer(editorReducer, initialEditorMeta)
  const [nodes, setNodes, applyNodes] = useNodesState<StepFlowNode>([])
  const [edges, setEdges, applyEdges] = useEdgesState<Edge>([])
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<EditorNotice | null>(null)

  const noticeRef = useRef<EditorNotice | null>(null)
  const showNotice = useCallback((next: EditorNotice | null) => {
    noticeRef.current = next
    setNotice(next)
  }, [])

  const metaRef = useRef(meta)
  metaRef.current = meta

  const {
    save: saveRecord,
    publish: publishRecord,
    edit: editRecord,
    pin: pinRecord,
    refresh: refreshRecord,
  } = workbench

  const loadGraph = useCallback((
    record: ProcessRecord,
    selectedNodeId: string | null = null,
    selectedEdgeId: string | null = null,
  ) => {
    setNodes(record.nodes.map(node => {
      const flow = toFlowNode(node)
      return node.id === selectedNodeId ? { ...flow, selected: true } : flow
    }))
    setEdges(record.edges.map(edge => {
      const flow = toFlowEdge(edge)
      return edge.id === selectedEdgeId ? { ...flow, selected: true } : flow
    }))
  }, [setNodes, setEdges])

  useEffect(() => {
    if (process === undefined) return
    const current = metaRef.current
    if (process.id !== current.processId) {
      showNotice(null)
      dispatch({ type: 'load', process })
      loadGraph(process)
      return
    }
    if (process.revision !== current.baseRevision) {
      dispatch({ type: 'sync', process })
      if (!current.dirty) {
        loadGraph(process, current.selectedNodeId, current.selectedEdgeId)
      }
      return
    }
    dispatch({ type: 'sync', process })
  }, [process, loadGraph, showNotice])

  const handleError = useCallback((error: unknown, prefix?: string) => {
    if (error instanceof ApiError && error.code === 'revision-conflict') {
      dispatch({ type: 'conflict', revision: error.current?.revision })
      showNotice({
        kind: 'error',
        message: '其他窗口已更新这个流程，保存被拒绝。你的修改仍在本地。',
        details: ['请重新载入最新版本后再保存。'],
      })
      return
    }
    const message = describeFailure(error)
    showNotice({
      kind: 'error',
      message: prefix === undefined ? message : `${prefix}：${message}`,
      details: error instanceof ApiError ? error.details : undefined,
    })
  }, [])

  const editable = meta.status === 'draft' && !saving
  const locked = meta.status === 'published' || meta.status === 'archived'

  const addNode = useCallback((kind: StepKind, nextPosition?: NodePosition) => {
    if (!editable) return
    const index = nodes.length
    const position = nextPosition ?? {
      x: 180,
      y: 30 + index * 130,
    }
    const node = createStepNode(kind, position, newStepId())
    setNodes(current => [
      ...current.map(item => item.selected ? { ...item, selected: false } : item),
      { ...toFlowNode(node), selected: true },
    ])
    dispatch({ type: 'select', nodeId: node.id, edgeId: null })
    dispatch({ type: 'dirty' })
  }, [editable, nodes.length, setNodes])

  const updateNode = useCallback((id: string, patch: Partial<StepNodeData>) => {
    if (!editable) return
    setNodes(current => current.map(node => node.id === id
      ? { ...node, data: { ...node.data, ...patch } }
      : node))
    dispatch({ type: 'dirty' })
  }, [editable, setNodes])

  const setMeta = useCallback((patch: {
    name?: string
    description?: string
    lane?: Lane
  }) => {
    if (!editable) return
    dispatch({ type: 'meta', patch })
  }, [editable])

  const onNodesChange = useCallback((changes: NodeChange<StepFlowNode>[]) => {
    applyNodes(changes)
    const structural = changes.some(change =>
      change.type === 'position'
      || change.type === 'remove'
      || change.type === 'add'
      || change.type === 'replace')
    if (structural) dispatch({ type: 'dirty' })

    const removed = new Set(changes
      .filter((change): change is Extract<NodeChange<StepFlowNode>, { type: 'remove' }> =>
        change.type === 'remove')
      .map(change => change.id))
    if (removed.size > 0) {
      setEdges(current => current.filter(edge =>
        !removed.has(edge.source) && !removed.has(edge.target)))
    }
  }, [applyNodes, setEdges])

  const onEdgesChange = useCallback((changes: EdgeChange<Edge>[]) => {
    applyEdges(changes)
    const structural = changes.some(change =>
      change.type === 'remove'
      || change.type === 'add'
      || change.type === 'replace')
    if (structural) dispatch({ type: 'dirty' })
  }, [applyEdges])

  const onConnect = useCallback((connection: Connection) => {
    if (!editable || connection.source === null || connection.target === null) return
    const next = connectEdges(
      edges.map(toProcessEdge),
      connection.source,
      connection.target,
      newEdgeId(),
    )
    if (next === null) return
    setEdges(next.map(toFlowEdge))
    dispatch({ type: 'dirty' })
  }, [editable, edges, setEdges])

  const onSelectionChange = useCallback((
    params: OnSelectionChangeParams<StepFlowNode, Edge>,
  ) => {
    const nodeId = params.nodes[0]?.id ?? null
    const edgeId = nodeId === null ? params.edges[0]?.id ?? null : null
    const current = metaRef.current
    if (current.selectedNodeId === nodeId && current.selectedEdgeId === edgeId) return
    dispatch({ type: 'select', nodeId, edgeId })
  }, [])

  const onNodesDelete = useCallback((deleted: StepFlowNode[]) => {
    const ids = new Set(deleted.map(node => node.id))
    setNodes(current => current.filter(node => !ids.has(node.id)))
    setEdges(current => current.filter(edge =>
      !ids.has(edge.source) && !ids.has(edge.target)))
    dispatch({ type: 'dirty' })
    const selected = metaRef.current.selectedNodeId
    if (selected !== null && ids.has(selected)) {
      dispatch({ type: 'select', nodeId: null, edgeId: null })
    }
  }, [setNodes, setEdges])

  const onEdgesDelete = useCallback(() => {
    dispatch({ type: 'dirty' })
  }, [])

  const deleteSelection = useCallback(() => {
    if (!editable) return
    const { selectedNodeId, selectedEdgeId } = metaRef.current
    if (selectedNodeId === null && selectedEdgeId === null) return
    const result = removeSelection(
      nodes.map(toStepNode),
      edges.map(toProcessEdge),
      selectedNodeId,
      selectedEdgeId,
    )
    setNodes(result.nodes.map(toFlowNode))
    setEdges(result.edges.map(toFlowEdge))
    dispatch({ type: 'select', nodeId: null, edgeId: null })
    dispatch({ type: 'dirty' })
  }, [editable, nodes, edges, setNodes, setEdges])

  const clearSelection = useCallback(() => {
    setNodes(current => current.some(node => node.selected)
      ? current.map(node => node.selected ? { ...node, selected: false } : node)
      : current)
    setEdges(current => current.some(edge => edge.selected)
      ? current.map(edge => edge.selected ? { ...edge, selected: false } : edge)
      : current)
    dispatch({ type: 'select', nodeId: null, edgeId: null })
  }, [setNodes, setEdges])

  const save = useCallback(async (): Promise<boolean> => {
    if (saving || !meta.dirty || meta.processId === null || meta.status !== 'draft') {
      return false
    }
    const graph = validateGraph(nodes.map(toStepNode), edges.map(toProcessEdge))
    if (!graph.ok) {
      showNotice({ kind: 'error', message: '流程结构不完整', details: graph.errors })
      return false
    }
    if (meta.name.trim() === '') {
      showNotice({ kind: 'error', message: '流程名称不能为空' })
      return false
    }

    setSaving(true)
    showNotice(null)
    try {
      const record = await saveRecord(meta.processId, {
        revision: meta.baseRevision,
        name: meta.name,
        description: meta.description,
        lane: meta.lane,
        nodes: graph.value.nodes,
        edges: graph.value.edges,
      })
      dispatch({ type: 'saved', process: record })
      loadGraph(record, metaRef.current.selectedNodeId, metaRef.current.selectedEdgeId)
      return true
    } catch (error) {
      handleError(error, '保存失败')
      return false
    } finally {
      setSaving(false)
    }
  }, [saving, meta, nodes, edges, saveRecord, loadGraph, handleError])

  const publish = useCallback(async (): Promise<boolean> => {
    if (saving || meta.processId === null) return false
    if (meta.dirty) {
      showNotice({ kind: 'info', message: '请先保存草稿再发布。' })
      return false
    }
    const graph = validateGraph(
      nodes.map(toStepNode),
      edges.map(toProcessEdge),
      { requireNodes: true },
    )
    if (!graph.ok) {
      showNotice({ kind: 'error', message: '发布前请先补齐流程', details: graph.errors })
      return false
    }

    setSaving(true)
    showNotice(null)
    try {
      const result = await publishRecord(meta.processId, meta.baseRevision)
      dispatch({ type: 'saved', process: result.process })
      loadGraph(result.process, metaRef.current.selectedNodeId, metaRef.current.selectedEdgeId)
      if (result.warnings.length > 0) {
        showNotice({
          kind: 'info',
          message: `已发布 v${result.process.publishedVersion ?? meta.version}；${result.warnings.length} 个绑定尚未解析`,
          details: result.warnings,
        })
      }
      return true
    } catch (error) {
      handleError(error, '发布失败')
      return false
    } finally {
      setSaving(false)
    }
  }, [saving, meta, nodes, edges, publishRecord, loadGraph, handleError, showNotice])

  const continueEditing = useCallback(async (): Promise<boolean> => {
    if (saving || meta.processId === null) return false
    setSaving(true)
    showNotice(null)
    try {
      const record = await editRecord(meta.processId, meta.baseRevision)
      dispatch({ type: 'saved', process: record })
      loadGraph(record, metaRef.current.selectedNodeId, metaRef.current.selectedEdgeId)
      return true
    } catch (error) {
      handleError(error, '继续编辑失败')
      return false
    } finally {
      setSaving(false)
    }
  }, [saving, meta.processId, meta.baseRevision, editRecord, loadGraph, handleError])

  const pin = useCallback(async (pinned: boolean): Promise<boolean> => {
    if (saving) return false
    const processId = metaRef.current.processId
    if (processId === null) return false
    try {
      const record = await pinRecord(processId, pinned)
      const current = metaRef.current
      if (current.processId !== processId) return true
      dispatch({ type: 'sync', process: record })
      if (record.revision !== current.baseRevision && !current.dirty) {
        loadGraph(record, current.selectedNodeId, current.selectedEdgeId)
      }
      return true
    } catch (error) {
      handleError(error, '置顶失败')
      return false
    }
  }, [saving, pinRecord, loadGraph, handleError])

  const reload = useCallback(async (): Promise<void> => {
    if (meta.processId === null) return
    setSaving(true)
    showNotice(null)
    try {
      const record = await refreshRecord(meta.processId)
      dispatch({ type: 'load', process: record })
      loadGraph(record)
    } catch (error) {
      handleError(error, '载入失败')
    } finally {
      setSaving(false)
    }
  }, [meta.processId, refreshRecord, loadGraph, handleError])

  const discard = useCallback(() => {
    if (process === undefined) return
    dispatch({ type: 'reset', process })
    loadGraph(process)
    showNotice(null)
  }, [process, loadGraph])

  const clear = useCallback(() => {
    setNodes([])
    setEdges([])
    dispatch({ type: 'clear' })
    showNotice(null)
  }, [setNodes, setEdges])

  const selectedNode = useMemo(() => {
    const node = nodes.find(item => item.id === meta.selectedNodeId)
    return node === undefined ? undefined : toStepNode(node)
  }, [nodes, meta.selectedNodeId])

  const selectedEdge = useMemo(() => {
    const edge = edges.find(item => item.id === meta.selectedEdgeId)
    return edge === undefined ? undefined : toProcessEdge(edge)
  }, [edges, meta.selectedEdgeId])

  return {
    meta,
    nodes,
    edges,
    selectedNode,
    selectedEdge,
    editable,
    locked,
    dirty: meta.dirty,
    saving,
    notice,
    lastNotice: () => noticeRef.current,
    addNode,
    updateNode,
    setMeta,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onSelectionChange,
    onNodesDelete,
    onEdgesDelete,
    deleteSelection,
    clearSelection,
    save,
    publish,
    continueEditing,
    pin,
    reload,
    discard,
    clear,
    dismissRemote: () => dispatch({ type: 'dismiss-remote' }),
    clearNotice: () => showNotice(null),
  }
}
