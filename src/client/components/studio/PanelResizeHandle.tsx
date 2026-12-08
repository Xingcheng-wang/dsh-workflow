import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import {
  clampPanelSize,
  PANEL_STORAGE_PREFIX,
  parseStoredPanelSize,
} from '../../panel-size'

type PanelAxis = 'x' | 'y'

export interface PanelSizeOptions {
  readonly axis: PanelAxis
  readonly storageKey: string
  readonly defaultSize: number
  readonly min: number
  readonly max: (panel: HTMLElement) => number
  readonly label: string
  readonly controls?: string
  readonly active?: boolean
}

export interface PanelSizeHandleProps {
  readonly role: 'separator'
  readonly tabIndex: number
  readonly 'aria-orientation': 'vertical' | 'horizontal'
  readonly 'aria-label': string
  readonly 'aria-valuemin': number
  readonly 'aria-valuemax': number
  readonly 'aria-valuenow': number
  readonly 'aria-valuetext': string
  readonly 'aria-controls'?: string
  readonly title: string
  readonly onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void
  readonly onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void
  readonly onDoubleClick: () => void
}

export interface PanelSizeResult {
  readonly panelRef: RefObject<HTMLElement | null>
  readonly style: CSSProperties | undefined
  readonly dragging: boolean
  readonly handleProps: PanelSizeHandleProps
}

const KEYBOARD_STEP = 16
const KEYBOARD_STEP_LARGE = 48
const DRAG_THRESHOLD = 3
const BODY_CLASS_X = 'tf-panel-resizing-x'
const BODY_CLASS_Y = 'tf-panel-resizing-y'

function readStoredSize(storageKey: string): number | undefined {
  try {
    return parseStoredPanelSize(window.localStorage.getItem(PANEL_STORAGE_PREFIX + storageKey))
  } catch {
    return undefined
  }
}

function writeStoredSize(storageKey: string, value: number | undefined): void {
  try {
    if (value === undefined) {
      window.localStorage.removeItem(PANEL_STORAGE_PREFIX + storageKey)
      return
    }
    window.localStorage.setItem(PANEL_STORAGE_PREFIX + storageKey, String(Math.round(value)))
  } catch {
    // Local storage can be unavailable in hardened browsers.
  }
}

/**
 * Resize a panel anchored to the right or bottom edge: dragging toward the
 * start edge (left/up) makes it larger.
 */
export function usePanelSize(options: PanelSizeOptions): PanelSizeResult {
  const { axis, storageKey, defaultSize, min, active = true } = options
  const optionsRef = useRef(options)
  optionsRef.current = options

  const [size, setSize] = useState<number | undefined>(() => readStoredSize(storageKey))
  const [dragging, setDragging] = useState(false)
  const [renderedSize, setRenderedSize] = useState<number>()
  const [ariaMax, setAriaMax] = useState<number>()
  const panelRef = useRef<HTMLElement | null>(null)
  const dragRef = useRef<{
    pointerId: number
    start: number
    startSize: number
    moved: boolean
    preferenceBefore: number | undefined
  } | undefined>(undefined)

  const applied = size === undefined
    ? undefined
    : clampPanelSize(size, min, ariaMax ?? Number.POSITIVE_INFINITY)
  const appliedRef = useRef<number | undefined>(applied)
  appliedRef.current = applied
  const sizeRef = useRef<number | undefined>(size)
  sizeRef.current = size

  const clampFor = useCallback((panel: HTMLElement, value: number): number => {
    const limit = Math.max(optionsRef.current.min, optionsRef.current.max(panel))
    return clampPanelSize(value, optionsRef.current.min, limit)
  }, [])

  const measure = useCallback((): number | undefined => {
    const panel = panelRef.current
    if (panel === null) return undefined
    const rect = panel.getBoundingClientRect()
    return optionsRef.current.axis === 'x' ? rect.width : rect.height
  }, [])

  useLayoutEffect(() => {
    if (!active) return
    const panel = panelRef.current
    if (panel === null) return
    const sync = (): void => {
      if (dragRef.current !== undefined) return
      const { axis, min, max } = optionsRef.current
      const limit = Math.max(min, max(panel))
      const rect = panel.getBoundingClientRect()
      setAriaMax(Math.round(limit))
      setRenderedSize(Math.round(axis === 'x' ? rect.width : rect.height))
    }
    sync()
    const parent = panel.parentElement
    if (parent === null) return
    const observer = new ResizeObserver(sync)
    observer.observe(parent)
    observer.observe(panel)
    return () => observer.disconnect()
  }, [active])

  useEffect(() => () => {
    document.body.classList.remove(BODY_CLASS_X, BODY_CLASS_Y)
  }, [])

  useEffect(() => {
    if (!dragging) return
    const move = (event: PointerEvent): void => {
      const drag = dragRef.current
      const panel = panelRef.current
      if (drag === undefined || panel === null) return
      event.preventDefault()
      const current = optionsRef.current.axis === 'x' ? event.clientX : event.clientY
      const delta = current - drag.start
      if (!drag.moved && Math.abs(delta) < DRAG_THRESHOLD) return
      drag.moved = true
      const next = clampFor(panel, drag.startSize - delta)
      sizeRef.current = next
      appliedRef.current = next
      setSize(next)
    }
    const finish = (cancel: boolean): void => {
      const drag = dragRef.current
      if (drag === undefined) return
      dragRef.current = undefined
      setDragging(false)
      document.body.classList.remove(BODY_CLASS_X, BODY_CLASS_Y)
      if (cancel) {
        sizeRef.current = drag.preferenceBefore
        appliedRef.current = drag.preferenceBefore
        setSize(drag.preferenceBefore)
        return
      }
      if (drag.moved) writeStoredSize(storageKey, sizeRef.current)
    }
    const onPointerUp = (): void => finish(false)
    const onPointerCancel = (): void => finish(false)
    const onBlur = (): void => finish(false)
    const onVisibility = (): void => {
      if (document.visibilityState === 'hidden') finish(false)
    }
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      finish(true)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    window.addEventListener('blur', onBlur)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [clampFor, dragging, storageKey])

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0 || dragRef.current !== undefined) return
    const panel = panelRef.current
    const measured = measure()
    if (panel === null || measured === undefined) return
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.focus({ preventScroll: true })
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Window-level listeners below still keep the drag alive.
    }
    dragRef.current = {
      pointerId: event.pointerId,
      start: optionsRef.current.axis === 'x' ? event.clientX : event.clientY,
      startSize: measured,
      moved: false,
      preferenceBefore: sizeRef.current,
    }
    setDragging(true)
    document.body.classList.add(optionsRef.current.axis === 'x' ? BODY_CLASS_X : BODY_CLASS_Y)
  }, [measure])

  const reset = useCallback(() => {
    writeStoredSize(storageKey, undefined)
    sizeRef.current = undefined
    appliedRef.current = undefined
    setSize(undefined)
  }, [storageKey])

  const onKeyDown = useCallback((event: ReactKeyboardEvent<HTMLElement>) => {
    const panel = panelRef.current
    if (panel === null) return
    if (event.key === 'Enter') {
      event.preventDefault()
      event.stopPropagation()
      reset()
      return
    }
    const current = appliedRef.current ?? measure() ?? defaultSize
    const step = event.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP
    const growKey = optionsRef.current.axis === 'x' ? 'ArrowLeft' : 'ArrowUp'
    const shrinkKey = optionsRef.current.axis === 'x' ? 'ArrowRight' : 'ArrowDown'
    let next: number
    if (event.key === growKey) {
      next = current + step
    } else if (event.key === shrinkKey) {
      next = current - step
    } else if (event.key === 'Home') {
      next = optionsRef.current.min
    } else if (event.key === 'End') {
      next = Math.max(optionsRef.current.min, optionsRef.current.max(panel))
    } else {
      return
    }
    event.preventDefault()
    const value = clampFor(panel, next)
    sizeRef.current = value
    appliedRef.current = value
    setSize(value)
    writeStoredSize(storageKey, value)
  }, [clampFor, defaultSize, measure, reset, storageKey])

  const style: CSSProperties | undefined = applied === undefined
    ? undefined
    : axis === 'x'
      ? { width: applied }
      : { height: applied, flexBasis: applied }

  const now = Math.round(applied ?? renderedSize ?? defaultSize)
  const maxValue = ariaMax ?? Math.max(min, defaultSize, now)
  const nowBounded = Math.min(maxValue, Math.max(min, now))

  const handleProps: PanelSizeHandleProps = {
    role: 'separator',
    tabIndex: 0,
    'aria-orientation': axis === 'x' ? 'vertical' : 'horizontal',
    'aria-label': options.label,
    'aria-valuemin': min,
    'aria-valuemax': maxValue,
    'aria-valuenow': nowBounded,
    'aria-valuetext': `${nowBounded} 像素`,
    ...(options.controls === undefined ? {} : { 'aria-controls': options.controls }),
    title: '拖动或用方向键调节；双击或回车恢复默认',
    onPointerDown,
    onKeyDown,
    onDoubleClick: reset,
  }

  return { panelRef, style, dragging, handleProps }
}

interface PanelResizeHandleProps {
  readonly edge: 'left' | 'top'
  readonly panel: PanelSizeResult
}

export function PanelResizeHandle({ edge, panel }: PanelResizeHandleProps) {
  return (
    <div
      className={`tf-panel-resizer tf-panel-resizer--${edge}${panel.dragging ? ' is-dragging' : ''}`}
      {...panel.handleProps}
    >
      <span className="tf-panel-resizer__grip" aria-hidden="true" />
    </div>
  )
}
