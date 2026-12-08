import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { StepKind } from '../../shared/types'
import { STEP_KINDS, STEP_KIND_COLOR } from '../step-kinds'

interface StepCreateMenuProps {
  readonly x: number
  readonly y: number
  onPick(kind: StepKind): void
  onClose(): void
}

const MENU_WIDTH = 236
const MENU_HEIGHT = 286

export function StepCreateMenu({ x, y, onPick, onClose }: StepCreateMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [position, setPosition] = useState(() => ({
    left: Math.max(12, Math.min(x, window.innerWidth - MENU_WIDTH - 12)),
    top: Math.max(12, Math.min(y, window.innerHeight - MENU_HEIGHT - 12)),
  }))

  useLayoutEffect(() => {
    const menu = menuRef.current
    if (menu === null) return
    const width = menu.offsetWidth
    const height = menu.offsetHeight
    setPosition({
      left: Math.max(12, Math.min(x, window.innerWidth - width - 12)),
      top: Math.max(12, Math.min(y, window.innerHeight - height - 12)),
    })
  }, [x, y])

  useEffect(() => {
    itemRefs.current[0]?.focus()
    const onResize = (): void => onClose()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [onClose])

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp'
      && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    const items = itemRefs.current.filter((item): item is HTMLButtonElement => item !== null)
    if (items.length === 0) return
    const active = document.activeElement
    const index = items.findIndex(item => item === active)
    const next = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? items.length - 1
        : event.key === 'ArrowDown'
          ? (index + 1 + items.length) % items.length
          : (index - 1 + items.length) % items.length
    items[next]?.focus()
  }

  return (
    <div
      className="tf-step-menu-layer"
      role="presentation"
      onPointerDown={onClose}
    >
      <div
        ref={menuRef}
        className="tf-step-menu"
        style={{ left: `${position.left}px`, top: `${position.top}px` }}
        role="menu"
        aria-label="在此新建步骤"
        onPointerDown={event => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="tf-step-menu__head">
          <span className="tf-step-menu__eyebrow">画布</span>
          <strong>在此新建步骤</strong>
        </div>
        {STEP_KINDS.map((item, index) => (
          <button
            key={item.kind}
            ref={element => { itemRefs.current[index] = element }}
            type="button"
            className="tf-step-menu__item"
            data-kind={item.kind}
            role="menuitem"
            onClick={() => {
              onPick(item.kind)
              onClose()
            }}
          >
            <i
              aria-hidden="true"
              style={{ background: STEP_KIND_COLOR[item.kind] }}
            />
            <span>
              <strong>{item.label}</strong>
              <small>{item.hint}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
