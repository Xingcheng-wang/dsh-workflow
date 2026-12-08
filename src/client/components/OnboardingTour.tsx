import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'

export const TOUR_STORAGE_KEY = 'trade-flow.tour.v1'

type Placement = 'right' | 'left' | 'bottom' | 'top' | 'center'

interface TourStep {
  readonly chapter: string
  readonly title: string
  readonly body: string
  readonly target?: string
  readonly placement: Placement
  readonly hint?: string
}

const STEPS: readonly TourStep[] = [
  {
    chapter: '序',
    title: '这张桌子，先把流程放稳',
    body: '流程工作台把流程、能力、信息和航线放在同一张桌面上。用九个小节熟悉它，随时可以从右上角的问号重新打开。',
    placement: 'center',
  },
  {
    chapter: '一',
    title: '流程库是你的案头',
    body: '新建、导入、置顶和选择流程都在左侧。选中一条流程，画布与检查器会一起切换；置顶会把正在处理的流程留在最上面。',
    target: '[data-tour="rail"], [data-tour="compact-rail"]',
    placement: 'right',
    hint: '左侧流程库',
  },
  {
    chapter: '二',
    title: '四种步骤，一条业务线',
    body: '人工、Agent、外部等待、自动工具。双击卡片直接改字，右键或双击空白处新建步骤；拖拽节点、连接步骤，让“谁在什么时候做什么”先变得清楚。',
    target: '[data-tour="canvas"]',
    placement: 'right',
    hint: '中间画布',
  },
  {
    chapter: '三',
    title: '保存、发布、运行',
    body: '发布会给当前版本拍一张快照，运行只读这张快照。之后继续编辑会生成新草稿，不会改写已发布的历史。',
    target: '[data-tour="canvas-actions"]',
    placement: 'bottom',
    hint: '保存与发布',
  },
  {
    chapter: '四',
    title: '把需求变成能力',
    body: '在“需求与能力”里解析流程需求，绑定工具、技能或插件。没有合适能力时，保留大模型或人工兜底，不假装已经找到。',
    target: '[data-tour="tab-requirement"], [data-tour="compact-inspector"]',
    placement: 'left',
    hint: '检查器 · 需求与能力',
  },
  {
    chapter: '五',
    title: '把信息收进流程',
    body: '报价、联系人、状态时间线、单证清单可以按流程和步骤开关；运行开始时会冻结本次选择，之后改开关不会改写历史。',
    target: '[data-tour="tab-presets"], [data-tour="compact-inspector"]',
    placement: 'left',
    hint: '检查器 · 信息收集',
  },
  {
    chapter: '六',
    title: '地图有两种真相',
    body: '计划航线由港口与海运网络推算；实际船位必须来自内部系统。没有数据时，地图不会伪造轨迹。',
    target: '[data-tour="map"]',
    placement: 'bottom',
    hint: '计划航线 / 实际追踪',
  },
  {
    chapter: '七',
    title: '物流追踪等待真实数据',
    body: '内部系统接入后，这里显示系统返回的船位、轨迹和状态。未接入时保持空白——这是诚实，不是缺陷。',
    target: '[data-tour="tab-tracking"], [data-tour="compact-inspector"]',
    placement: 'left',
    hint: '检查器 · 物流追踪',
  },
  {
    chapter: '终',
    title: '随时回到这张桌子',
    body: '点击右上角的问号可以重开导览，齿轮里可以调整全局字号。现在可以新建一条流程，或者从左侧打开已有流程。',
    target: '[data-tour="tour"]',
    placement: 'bottom',
    hint: '新手教程入口',
  },
]

export function tourWasSeen(): boolean {
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) === 'done'
  } catch {
    return false
  }
}

export function markTourSeen(): void {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, 'done')
  } catch {
    // Local storage can be unavailable in hardened browsers.
  }
}

interface RectState {
  readonly top: number
  readonly left: number
  readonly width: number
  readonly height: number
  readonly right: number
  readonly bottom: number
}

function measure(
  target: string | undefined,
  origin: { top: number; left: number },
): RectState | undefined {
  if (target === undefined) return undefined
  for (const element of document.querySelectorAll(target)) {
    if (!(element instanceof HTMLElement)) continue
    const rect = element.getBoundingClientRect()
    if (rect.width < 2 || rect.height < 2) continue
    if (rect.right <= 0 || rect.left >= window.innerWidth) continue
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue
    return {
      top: rect.top - origin.top,
      left: rect.left - origin.left,
      width: rect.width,
      height: rect.height,
      right: rect.right - origin.left,
      bottom: rect.bottom - origin.top,
    }
  }
  return undefined
}

function positionCard(
  rect: RectState | undefined,
  placement: Placement,
  size: { width: number; height: number },
  area: { width: number; height: number },
): CSSProperties {
  if (rect === undefined || placement === 'center') {
    return { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
  }
  const gap = 18
  const margin = 16
  let left = rect.left
  let top = rect.top

  if (placement === 'right') {
    left = rect.right + gap
    if (left + size.width > area.width - margin) left = rect.left - size.width - gap
    top = rect.top
  } else if (placement === 'left') {
    left = rect.left - size.width - gap
    if (left < margin) left = rect.right + gap
    top = rect.top
  } else if (placement === 'bottom') {
    left = rect.left
    top = rect.bottom + gap
    if (top + size.height > area.height - margin) top = rect.top - size.height - gap
  } else {
    left = rect.left
    top = rect.top - size.height - gap
    if (top < margin) top = rect.bottom + gap
  }

  left = Math.min(Math.max(left, margin), Math.max(margin, area.width - size.width - margin))
  top = Math.min(Math.max(top, margin), Math.max(margin, area.height - size.height - margin))
  return { left: `${left}px`, top: `${top}px` }
}

export function OnboardingTour({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState<RectState>()
  const [size, setSize] = useState({ width: 380, height: 280 })
  const [area, setArea] = useState({ width: 1024, height: 768 })
  const rootRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const primaryRef = useRef<HTMLButtonElement | null>(null)
  const step = STEPS[index]!
  const isFirst = index === 0
  const isLast = index === STEPS.length - 1

  const finish = (): void => {
    markTourSeen()
    onClose()
  }

  const next = (): void => {
    if (isLast) finish()
    else setIndex(current => Math.min(STEPS.length - 1, current + 1))
  }

  const previous = (): void => {
    setIndex(current => Math.max(0, current - 1))
  }

  useLayoutEffect(() => {
    const update = (): void => {
      const root = rootRef.current
      const rootBounds = root?.getBoundingClientRect()
      if (rootBounds !== undefined && rootBounds.width > 0) {
        setArea({ width: rootBounds.width, height: rootBounds.height })
      }
      setRect(measure(step.target, {
        top: rootBounds?.top ?? 0,
        left: rootBounds?.left ?? 0,
      }))
      const card = cardRef.current
      if (card !== null) {
        const bounds = card.getBoundingClientRect()
        if (bounds.width > 0 && bounds.height > 0) {
          setSize({ width: bounds.width, height: bounds.height })
        }
      }
    }
    update()
    const frame = window.requestAnimationFrame(update)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [index, step.target])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [])

  useEffect(() => {
    primaryRef.current?.focus()
  }, [index])

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault()
        finish()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        next()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        previous()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const cardStyle = positionCard(rect, step.placement, size, area)
  const centered = rect === undefined || step.placement === 'center'

  return (
    <div className="tf-tour" role="presentation" ref={rootRef}>
      <div className={`tf-tour__blocker${centered ? ' is-dim' : ''}`} aria-hidden="true" />
      {rect === undefined ? null : (
        <div
          className="tf-tour__spot"
          style={{
            top: `${Math.max(0, rect.top - 8)}px`,
            left: `${Math.max(0, rect.left - 8)}px`,
            width: `${rect.width + 16}px`,
            height: `${rect.height + 16}px`,
          }}
          aria-hidden="true"
        />
      )}

      <div
        ref={cardRef}
        className={`tf-tour__card${centered ? ' tf-tour__card--center' : ''}`}
        style={cardStyle}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tf-tour-title"
      >
        <button
          type="button"
          className="tf-tour__close"
          onClick={finish}
          aria-label="关闭新手教程"
        >
          ×
        </button>
        <div className="tf-tour__eyebrow">
          <span>流程工作台 · 新手导览</span>
          <span className="tf-num">{String(index + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}</span>
        </div>
        <div className="tf-tour__chapter" aria-hidden="true">{step.chapter}</div>
        <h2 id="tf-tour-title">{step.title}</h2>
        <p className="tf-tour__body">{step.body}</p>
        {step.hint === undefined ? null : (
          <p className="tf-tour__hint"><i aria-hidden="true" />{step.hint}</p>
        )}

        <div className="tf-tour__progress" aria-hidden="true">
          {STEPS.map((item, stepIndex) => (
            <span key={item.chapter} data-on={stepIndex <= index ? 'true' : undefined} />
          ))}
        </div>

        <div className="tf-tour__actions">
          <button type="button" className="tf-tour__skip" onClick={finish}>
            跳过
          </button>
          <div className="tf-tour__nav">
            {isFirst ? null : (
              <button type="button" className="tf-button tf-button--small" onClick={previous}>
                上一步
              </button>
            )}
            <button
              ref={primaryRef}
              type="button"
              className="tf-button tf-button--small tf-button--primary"
              onClick={next}
            >
              {isFirst ? '开始导览' : isLast ? '完成' : '下一步'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
