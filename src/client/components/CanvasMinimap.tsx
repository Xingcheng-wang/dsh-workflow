import {
  MiniMap,
  useReactFlow,
  useViewport,
  type Node,
} from '@xyflow/react'
import type { StepNodeData } from '../editor/graph'
import { STEP_KIND_COLOR } from '../step-kinds'
import type { Theme } from '../theme'

function minimapNodeColor(node: Node): string {
  const kind = (node.data as StepNodeData).kind
  return STEP_KIND_COLOR[kind] ?? 'var(--tf-rule-strong)'
}

export function CanvasMinimap({ theme }: { theme: Theme }) {
  const { fitView, zoomIn, zoomOut } = useReactFlow()
  const { zoom } = useViewport()

  return (
    <>
      <MiniMap
        pannable
        zoomable
        position="top-right"
        className="tf-minimap"
        ariaLabel="流程缩略图"
        nodeColor={minimapNodeColor}
        nodeBorderRadius={1}
        nodeStrokeWidth={1}
        nodeStrokeColor={theme === 'dark' ? '#12171a' : '#f7f8f4'}
        maskColor={theme === 'dark'
          ? 'rgba(18, 23, 26, 0.72)'
          : 'rgba(236, 238, 234, 0.72)'}
      />
      <div className="tf-minimap-dock" role="toolbar" aria-label="缩略图控制">
        <button
          type="button"
          onClick={() => { void zoomOut() }}
          aria-label="缩小画布"
          title="缩小画布"
        >
          −
        </button>
        <span className="tf-minimap-dock__zoom tf-num" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => { void zoomIn() }}
          aria-label="放大画布"
          title="放大画布"
        >
          +
        </button>
        <button
          type="button"
          className="tf-minimap-dock__fit"
          onClick={() => { void fitView({ padding: 0.2, maxZoom: 1, duration: 180 }) }}
          title="缩放到全部步骤"
        >
          适应
        </button>
      </div>
    </>
  )
}
