import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react'

export function StudioEdgeLine({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  label,
  markerEnd,
  style,
  data,
}: EdgeProps) {
  const [path, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature: 0.3,
  })
  const active = (data as { active?: boolean } | undefined)?.active === true
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} />
      {active && (
        <g className="tf-edge-packet" aria-hidden="true">
          <circle className="tf-edge-packet__halo" r="7">
            <animateMotion dur="1.6s" repeatCount="indefinite" path={path} />
          </circle>
          <circle className="tf-edge-packet__dot" r="2.8">
            <animateMotion dur="1.6s" repeatCount="indefinite" path={path} />
          </circle>
        </g>
      )}
      {label !== undefined && label !== null && label !== '' && (
        <EdgeLabelRenderer>
          <div
            className="tf-edge-label"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}
