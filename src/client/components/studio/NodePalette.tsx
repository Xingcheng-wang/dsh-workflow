import { useMemo, useState, type CSSProperties } from 'react'
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  NODE_TYPES,
} from '../../../shared/studio-registry'
import { toolNodeType } from '../../../shared/studio-tools'
import type { CustomToolDefinition, NodeCategory, NodeTypeDefinition } from '../../../shared/studio'
import { STUDIO_ACCOUNT_DEMO_ID } from '../../../shared/studio-account'
import { StudioIcon } from './StudioIcon'

interface NodePaletteProps {
  tools: readonly CustomToolDefinition[]
  accountId?: string
  onAdd: (typeId: string) => void
  onNewTool: () => void
  disabled?: boolean
}

export function NodePalette({
  tools,
  accountId,
  onAdd,
  onNewTool,
  disabled = false,
}: NodePaletteProps) {
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState<'all' | 'tools'>('all')
  const [closed, setClosed] = useState<ReadonlySet<NodeCategory>>(() => new Set())

  const tradeAllowed = accountId === STUDIO_ACCOUNT_DEMO_ID
  const baseTypes = useMemo(
    () => NODE_TYPES.filter(type => type.trade !== true || tradeAllowed),
    [tradeAllowed],
  )
  const customTypes = useMemo(() => tools.map(toolNodeType), [tools])
  const allTypes = useMemo(() => [...baseTypes, ...customTypes], [baseTypes, customTypes])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return allTypes.filter(type => {
      if (domain === 'tools' && type.trade !== true && type.customTool !== true) return false
      if (needle === '') return true
      return `${type.label} ${type.description} ${type.id}`.toLowerCase().includes(needle)
    })
  }, [allTypes, domain, query])

  const toggle = (category: NodeCategory) => {
    setClosed(current => {
      const next = new Set(current)
      if (next.has(category)) next.delete(category)
      else next.add(category)
      return next
    })
  }

  const renderItem = (type: NodeTypeDefinition) => (
    <button
      key={type.id}
      type="button"
      className={`tf-palette-item${type.available === false ? ' is-planned' : ''}${type.customTool === true ? ' is-tool' : ''}`}
      draggable={!disabled && type.available !== false}
      disabled={disabled || type.available === false}
      title={type.available === false ? `${type.description}（下一阶段开放）` : type.description}
      onDragStart={event => {
        if (disabled || type.available === false) return
        event.dataTransfer.setData('application/x-trade-flow-node', type.id)
        event.dataTransfer.effectAllowed = 'copy'
      }}
      onClick={() => {
        if (!disabled && type.available !== false) onAdd(type.id)
      }}
    >
      <span className="tf-palette-item__icon">
        <StudioIcon name={type.icon} size={15} />
      </span>
      <span className="tf-palette-item__body">
        <span className="tf-palette-item__label">
          {type.label}
          {type.customTool === true && <em className="is-tool">工具</em>}
          {type.customTool !== true && type.trade === true && <em>内置</em>}
        </span>
        <span className="tf-palette-item__desc">{type.description}</span>
      </span>
      <span className="tf-palette-item__grip" aria-hidden="true">⋮⋮</span>
    </button>
  )

  return (
    <section className="tf-palette" aria-label="节点库">
      <header className="tf-palette__head">
        <div>
          <div className="tf-palette__eyebrow">Node library</div>
          <h2 className="tf-palette__title">节点库</h2>
        </div>
        <span className="tf-palette__count tf-num">{filtered.length}</span>
      </header>
      <p className="tf-palette__hint">
        拖入画布，或单击添加。信源负责进入和读取数据，控制节点决定“怎么走”，动作节点决定“谁来做”；可复用的逻辑放进自定义工具。
      </p>
      <div className="tf-palette__tools">
        <label className="tf-palette__search">
          <StudioIcon name="search" size={14} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="搜索节点或工具"
            aria-label="搜索节点"
          />
          {query !== '' && (
            <button type="button" onClick={() => setQuery('')} aria-label="清空搜索">
              <StudioIcon name="close" size={12} />
            </button>
          )}
        </label>
        <div className="tf-palette__domain" role="group" aria-label="节点范围">
          <button
            type="button"
            className={domain === 'all' ? 'is-on' : ''}
            onClick={() => setDomain('all')}
          >
            全部
          </button>
          <button
            type="button"
            className={domain === 'tools' ? 'is-on' : ''}
            onClick={() => setDomain('tools')}
          >
            工具
          </button>
        </div>
      </div>

      <div className="tf-palette__groups">
        {CATEGORY_ORDER.map(category => {
          const meta = CATEGORY_META[category]
          const categoryItems = filtered.filter(type => type.category === category)
          const regularItems = category === 'action'
            ? categoryItems.filter(type => type.trade !== true && type.customTool !== true)
            : categoryItems
          const toolItems = category === 'action'
            ? categoryItems.filter(type => type.trade === true || type.customTool === true)
            : []
          if (regularItems.length === 0 && toolItems.length === 0) return null
          const isClosed = closed.has(category) && query.trim() === ''
          return (
            <section
              key={category}
              className={`tf-palette-group${isClosed ? ' is-closed' : ''}`}
              style={{ '--tf-palette-accent': meta.accent } as CSSProperties}
            >
              <button
                type="button"
                className="tf-palette-group__head"
                onClick={() => toggle(category)}
                aria-expanded={!isClosed}
              >
                <span className="tf-palette-group__mark" />
                <span className="tf-palette-group__text">
                  <span className="tf-palette-group__title">{meta.label}</span>
                  <span className="tf-palette-group__eyebrow">{meta.eyebrow}</span>
                </span>
                <span className="tf-palette-group__count tf-num">{regularItems.length + toolItems.length}</span>
                <span className={`tf-palette-group__chevron${isClosed ? '' : ' is-open'}`}>
                  <StudioIcon name="chevron" size={14} />
                </span>
              </button>
              {!isClosed && (
                <div className="tf-palette-group__items">
                  {regularItems.map(renderItem)}
                  {category === 'action' && (
                    <div className="tf-palette-subgroup">
                      <div className="tf-palette-subgroup__head">
                        <span>
                          自定义工具
                          {toolItems.length > 0 && <b className="tf-num">{toolItems.length}</b>}
                        </span>
                        <button type="button" onClick={onNewTool} title="新建自定义工具">
                          <StudioIcon name="plus" size={12} />
                          新建
                        </button>
                      </div>
                      <p className="tf-palette-subgroup__hint">
                        {tradeAllowed
                          ? '工具保存在当前账户；外贸系列是预置工具，可直接使用。'
                          : '工具保存在当前账户；外贸节点和外贸工具只在 K 账户显示。'}
                      </p>
                      {toolItems.length === 0 ? (
                        <button type="button" className="tf-palette-subgroup__empty" onClick={onNewTool}>
                          <StudioIcon name="zap" size={14} />
                          还没有自定义工具，创建一个
                        </button>
                      ) : toolItems.map(renderItem)}
                    </div>
                  )}
                </div>
              )}
            </section>
          )
        })}
        {filtered.length === 0 && (
          <div className="tf-palette__empty">
            <StudioIcon name="search" size={18} />
            <p>没有匹配的节点</p>
            <button type="button" onClick={() => { setQuery(''); setDomain('all') }}>清除筛选</button>
          </div>
        )}
      </div>
    </section>
  )
}
