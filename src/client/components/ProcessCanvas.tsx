import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  useReactFlow,
  type Edge,
  type ReactFlowInstance,
} from '@xyflow/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  NodePosition,
  ProcessRecord,
  RunSummary,
  RunView,
  StepKind,
} from '../../shared/types'
import { describeError } from '../data/errors'
import type { LoadState } from '../data/useWorkbench'
import type { StepFlowNode } from '../editor/graph'
import type { ProcessEditor } from '../editor/useProcessEditor'
import type { Theme } from '../theme'
import { CanvasMinimap } from './CanvasMinimap'
import { CanvasToolbar } from './CanvasToolbar'
import { RunStatusPill } from './RunStatusPill'
import { StatusPill } from './StatusPill'
import { StepCreateMenu } from './StepCreateMenu'
import { StepEditingContext } from './step-editing'
import { StepNodeCard } from './StepNodeCard'

interface ProcessCanvasProps {
  state: LoadState
  process: ProcessRecord | undefined
  editor: ProcessEditor
  theme: Theme
  run?: RunView
  latestRun?: RunSummary
  onPublish: () => void
  onContinueEditing: () => void
  onPin: () => void
  onExport: () => void
  onRetry: () => void
  onRun: () => void
  onOpenRun: () => void
  shortcutsDisabled?: boolean
}

const NODE_TYPES = { step: StepNodeCard }

interface CanvasMenuEvent {
  readonly clientX: number
  readonly clientY: number
  preventDefault(): void
}

interface CreateMenuState {
  readonly x: number
  readonly y: number
  readonly position: NodePosition
}

/** Fit newly added steps into view without remounting the canvas. */
function FitOnAdd({ count }: { count: number }) {
  const { fitView } = useReactFlow()
  const previous = useRef(count)

  useEffect(() => {
    if (count > previous.current) {
      const frame = window.requestAnimationFrame(() => {
        void fitView({ padding: 0.3, maxZoom: 1, duration: 180 })
      })
      previous.current = count
      return () => window.cancelAnimationFrame(frame)
    }
    previous.current = count
    return undefined
  }, [count, fitView])

  return null
}

function versionLabel(editor: ProcessEditor): string {
  const { status, version, publishedVersion } = editor.meta
  if (status === 'published') return `v${version}`
  if (publishedVersion === null) return `v${version}`
  return `草稿 v${version} · 已发布 v${publishedVersion}`
}

export function ProcessCanvas({
  state,
  process,
  editor,
  theme,
  run,
  latestRun,
  onPublish,
  onContinueEditing,
  onPin,
  onExport,
  onRetry,
  onRun,
  onOpenRun,
  shortcutsDisabled = false,
}: ProcessCanvasProps) {
  const [createMenu, setCreateMenu] = useState<CreateMenuState | null>(null)
  const flowRef = useRef<ReactFlowInstance<StepFlowNode, Edge> | null>(null)

  const openCreateMenu = useCallback((event: CanvasMenuEvent): void => {
    event.preventDefault()
    if (!editor.editable) return
    const flow = flowRef.current
    if (flow === null) return
    const point = flow.screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    })
    setCreateMenu({
      x: event.clientX,
      y: event.clientY,
      position: { x: point.x - 108, y: point.y - 28 },
    })
  }, [editor.editable])

  useEffect(() => {
    if (!editor.editable) setCreateMenu(null)
  }, [editor.editable])

  const stepEditing = useMemo(() => ({
    editable: editor.editable,
    updateNode: editor.updateNode,
  }), [editor.editable, editor.updateNode])

  const edgeOptions = useMemo(() => ({
    type: 'smoothstep' as const,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 14,
      height: 14,
      color: theme === 'dark' ? '#4b575a' : '#a9b5ae',
    },
  }), [theme])

  const stepRuns = useMemo(
    () => new Map((run?.steps ?? []).map(step => [step.stepId, step])),
    [run],
  )
  const currentStepId = run?.steps.find(step => step.status === 'running')?.stepId
    ?? run?.steps.find(step => step.status === 'awaiting-input')?.stepId
    ?? (run?.status === 'paused' || run?.status === 'interrupted'
      ? run.steps.find(step => step.status === 'pending')?.stepId
      : undefined)
  const displayNodes = useMemo(() => editor.nodes.map(node => {
    const step = stepRuns.get(node.id)
    return {
      ...node,
      data: {
        ...node.data,
        run: step === undefined ? undefined : {
          status: step.status,
          progress: step.progress?.percent,
          current: node.id === currentStepId,
        },
      },
    }
  }), [editor.nodes, stepRuns, currentStepId])
  const displayEdges = useMemo(() => editor.edges.map(edge => {
    const from = stepRuns.get(edge.source)?.status
    const to = stepRuns.get(edge.target)?.status
    const active = from === 'running' || from === 'awaiting-input'
      || to === 'running' || to === 'awaiting-input'
    const done = from === 'succeeded' && to === 'succeeded'
    const failed = from === 'failed' || to === 'failed'
    return {
      ...edge,
      animated: run?.status === 'running' && active,
      className: [
        'tf-flow-edge',
        done ? 'tf-flow-edge--done' : '',
        failed ? 'tf-flow-edge--failed' : '',
        active ? 'tf-flow-edge--active' : '',
      ].filter(Boolean).join(' '),
    }
  }), [editor.edges, stepRuns, run?.status])

  if (state.status === 'loading') {
    return (
      <main className="tf-canvas" aria-busy="true" aria-label="流程画布加载中">
        <div className="tf-canvas__loading">
          <span className="tf-skeleton" />
          <span className="tf-skeleton" />
          <span className="tf-skeleton" />
        </div>
      </main>
    )
  }

  if (state.status === 'error') {
    return (
      <main className="tf-canvas">
        <div className="tf-canvas__stage">
          <div className="tf-state" role="alert">
            <h2>无法加载流程</h2>
            <p>{describeError(state.code)}</p>
            <button type="button" className="tf-button" onClick={onRetry}>
              重试
            </button>
          </div>
        </div>
      </main>
    )
  }

  if (!process) {
    return (
      <main className="tf-canvas">
        <div className="tf-canvas__stage">
          <div className="tf-canvas__grid" aria-hidden="true" />
          <div className="tf-state">
            <h2>{editor.dirty ? '当前流程已被删除' : '选择一个流程'}</h2>
            <p>
              {editor.dirty
                ? '未保存修改仍在本页，可以先导出本地副本，或放弃修改。'
                : '从左侧流程库选择，或新建一个流程。'}
            </p>
            {editor.dirty ? (
              <div className="tf-state__actions">
                <button
                  type="button"
                  className="tf-button tf-button--primary"
                  onClick={onExport}
                >
                  导出本地副本
                </button>
                <button
                  type="button"
                  className="tf-button tf-button--danger"
                  onClick={editor.clear}
                >
                  放弃修改
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </main>
    )
  }

  const title = editor.meta.name.trim() || process.name
  const remoteRevision = editor.meta.remoteRevision
  const notice = editor.notice
  const runStatus = run?.status ?? latestRun?.status
  const totalSteps = run?.steps.length ?? latestRun?.totalSteps ?? 0
  const succeededSteps = run !== undefined
    ? run.steps.filter(step => step.status === 'succeeded').length
    : latestRun?.succeededSteps ?? 0
  const runProgress = totalSteps === 0
    ? 0
    : Math.round((succeededSteps / totalSteps) * 100)

  return (
    <main className="tf-canvas" data-tour="canvas">
      <div className="tf-canvas__head">
        <div>
          <div className="tf-canvas__eyebrow">流程画布</div>
          <h1 className="tf-canvas__title">{title}</h1>
        </div>
        <div className="tf-canvas__meta">
          {runStatus === undefined ? null : (
            <RunStatusPill status={runStatus} progress={runProgress} />
          )}
          {runStatus === undefined ? null : (
            <span className="tf-num">{succeededSteps}/{totalSteps}</span>
          )}
          <StatusPill status={process.status} />
          <span className="tf-num">{versionLabel(editor)}</span>
        </div>
      </div>

      <CanvasToolbar
        editor={editor}
        runStatus={runStatus}
        hasPublished={process.published !== null}
        onPublish={onPublish}
        onContinueEditing={onContinueEditing}
        onPin={onPin}
        onRun={onRun}
        onOpenRun={onOpenRun}
      />

      {run !== undefined && (run.processVersion !== editor.meta.version || editor.dirty) ? (
        <div className="tf-notice tf-notice--warn" role="status">
          <div className="tf-notice__body">
            画布显示当前草稿；节点状态来自运行快照 v{run.processVersion}，可能与画布内容不同。
          </div>
        </div>
      ) : null}

      {remoteRevision !== null && notice === null ? (
        <div className="tf-notice tf-notice--warn" role="status">
          <div className="tf-notice__body">
            其他窗口已更新这个流程（r{remoteRevision}）。你的未保存修改仍保留。
          </div>
          <button type="button" className="tf-notice__action" onClick={onExport}>
            导出本地副本
          </button>
          <button type="button" className="tf-notice__action" onClick={() => void editor.reload()}>
            放弃并载入
          </button>
          <button type="button" className="tf-notice__action" onClick={editor.dismissRemote}>
            保留修改
          </button>
        </div>
      ) : null}

      {notice !== null ? (
        <div
          className={`tf-notice tf-notice--${notice.kind}`}
          role={notice.kind === 'error' ? 'alert' : 'status'}
        >
          <div className="tf-notice__body">
            <div>{notice.message}</div>
            {notice.details !== undefined && notice.details.length > 0 ? (
              <ul>
                {notice.details.map(detail => <li key={detail}>{detail}</li>)}
              </ul>
            ) : null}
          </div>
          {remoteRevision !== null ? (
            <>
              <button type="button" className="tf-notice__action" onClick={onExport}>
                导出本地副本
              </button>
              <button type="button" className="tf-notice__action" onClick={() => void editor.reload()}>
                放弃并载入
              </button>
            </>
          ) : null}
          <button
            type="button"
            className="tf-notice__close"
            onClick={editor.clearNotice}
            aria-label="关闭提示"
          >
            ×
          </button>
        </div>
      ) : null}

      <div className="tf-canvas__stage tf-canvas__stage--flow">
        <StepEditingContext.Provider value={stepEditing}>
          <ReactFlow<StepFlowNode, Edge>
            // Rebuild React Flow's handle internals when a lock or version flip
            // would otherwise leave existing edges unrendered.
            key={`${process.id}:${process.status}:${process.version}`}
            className="tf-flow"
            nodes={displayNodes}
            edges={displayEdges}
            nodeTypes={NODE_TYPES}
            onInit={instance => { flowRef.current = instance }}
            onNodesChange={editor.onNodesChange}
            onEdgesChange={editor.onEdgesChange}
            onConnect={editor.onConnect}
            onSelectionChange={editor.onSelectionChange}
            onNodesDelete={editor.onNodesDelete}
            onEdgesDelete={editor.onEdgesDelete}
            onPaneContextMenu={openCreateMenu}
            onNodeContextMenu={openCreateMenu}
            onPaneClick={event => {
              if (event.detail >= 2) openCreateMenu(event)
            }}
            defaultEdgeOptions={edgeOptions}
            fitView
            fitViewOptions={{ padding: 0.3, maxZoom: 1 }}
            colorMode={theme}
            nodesDraggable={editor.editable}
            nodesConnectable={editor.editable}
            elementsSelectable
            deleteKeyCode={editor.editable && !shortcutsDisabled ? ['Backspace', 'Delete'] : null}
            multiSelectionKeyCode={null}
            selectionKeyCode={null}
            zoomOnDoubleClick={false}
            minZoom={0.3}
            maxZoom={1.8}
          >
            <Background
              gap={18}
              size={1}
              color={theme === 'dark' ? '#343d40' : '#c7cfc9'}
            />
            <Controls showInteractive={false} />
            <CanvasMinimap theme={theme} />
            <FitOnAdd count={editor.nodes.length} />
          </ReactFlow>
        </StepEditingContext.Provider>

        {editor.nodes.length === 0 ? (
          <div className="tf-graph-empty">
            <div className="tf-canvas__empty-mark" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <h2>{editor.editable ? '添加第一个步骤' : '这个流程还没有步骤'}</h2>
            <p>
              {editor.editable
                ? '从上方工具栏选择人工、Agent、外部等待或自动工具，或在画布上右键、双击空白处。'
                : '已发布流程没有步骤。继续编辑后可以补充。'}
            </p>
          </div>
        ) : null}
      </div>

      {createMenu !== null ? (
        <StepCreateMenu
          x={createMenu.x}
          y={createMenu.y}
          onPick={(kind: StepKind) => editor.addNode(kind, createMenu.position)}
          onClose={() => setCreateMenu(null)}
        />
      ) : null}
    </main>
  )
}
