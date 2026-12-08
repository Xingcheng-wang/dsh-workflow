import { useEffect, useRef, useState } from 'react'
import {
  bindingFromCandidate,
  CAPABILITY_SOURCE_META,
} from '../../shared/discovery'
import type {
  CapabilityBinding,
  CapabilityCandidate,
  DiscoveryResult,
  ProcessRecord,
} from '../../shared/types'
import { discoverCapabilities } from '../data/api'
import { describeFailure } from '../data/errors'
import type { ProcessEditor } from '../editor/useProcessEditor'

interface CapabilityPanelProps {
  process: ProcessRecord
  editor: ProcessEditor
  onSetBinding: (stepId: string, binding: CapabilityBinding | null) => Promise<void>
  onOpenPlugins: (packageName?: string) => void
}

function llmLabel(result: DiscoveryResult): string {
  if (result.llm.status === 'ok') {
    const route = [result.llm.provider, result.llm.model].filter(Boolean).join(' / ')
    return route === '' ? '模型解析' : `模型解析 · ${route}`
  }
  return result.llm.status === 'fallback'
    ? '已回退关键词匹配'
    : '模型不可用 · 已回退关键词匹配'
}

function CandidateRow({
  candidate,
  selected,
  busy,
  bound,
  onBind,
  onView,
}: {
  candidate: CapabilityCandidate
  selected: boolean
  busy: boolean
  bound: boolean
  onBind: () => void
  onView?: () => void
}) {
  const meta = CAPABILITY_SOURCE_META[candidate.source]
  return (
    <li className="tf-capability" data-source={candidate.source}>
      <div className="tf-capability__head">
        <span className="tf-capability__source">{meta.label}</span>
        <strong>{candidate.name}</strong>
        {candidate.resolved ? null : <span className="tf-capability__unresolved">未解析</span>}
      </div>
      <p className="tf-capability__reason">{candidate.reason}</p>
      {candidate.description === '' ? null : (
        <p className="tf-capability__description">{candidate.description}</p>
      )}
      <div className="tf-capability__actions">
        {candidate.installTarget === undefined ? null : (
          <small className="tf-capability__target">安装目标 {candidate.installTarget}</small>
        )}
        {onView === undefined ? null : (
          <button type="button" className="tf-capability__link" onClick={onView}>
            查看
          </button>
        )}
        <button
          type="button"
          className="tf-button tf-button--small"
          disabled={!selected || busy || bound}
          onClick={onBind}
          title={selected ? undefined : '先选择一个步骤'}
        >
          {bound ? '已绑定' : candidate.source === 'market' ? '绑定待安装' : '绑定'}
        </button>
      </div>
    </li>
  )
}

export function CapabilityPanel({
  process,
  editor,
  onSetBinding,
  onOpenPlugins,
}: CapabilityPanelProps) {
  const [stepId, setStepId] = useState('')
  const [draft, setDraft] = useState(editor.meta.description)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const [result, setResult] = useState<DiscoveryResult>()
  const [bindingBusy, setBindingBusy] = useState<string>()
  const [bindingError, setBindingError] = useState<string>()
  const abortRef = useRef<AbortController | undefined>(undefined)
  const editable = editor.editable

  useEffect(() => {
    setDraft(editor.meta.description)
  }, [process.id, editor.meta.description])

  useEffect(() => () => abortRef.current?.abort(), [])

  const updateDraft = (value: string): void => {
    setDraft(value)
    if (editable) editor.setMeta({ description: value })
  }

  const run = async (): Promise<void> => {
    if (busy) return
    if (draft.trim() === '' && process.description.trim() === '') {
      setError('先写下这段流程要解决的问题。')
      return
    }
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    setBusy(true)
    setError(undefined)
    setBindingError(undefined)
    try {
      const discovery = await discoverCapabilities({
        processId: process.id,
        ...(stepId === '' ? {} : { stepId }),
        text: draft,
      }, controller.signal)
      if (!controller.signal.aborted) setResult(discovery)
    } catch (cause) {
      if (controller.signal.aborted) return
      setError(describeFailure(cause))
    } finally {
      if (abortRef.current === controller) {
        setBusy(false)
        abortRef.current = undefined
      }
    }
  }

  const bind = async (candidate: CapabilityCandidate): Promise<void> => {
    if (stepId === '') return
    setBindingBusy(candidate.id)
    setBindingError(undefined)
    try {
      await onSetBinding(
        stepId,
        bindingFromCandidate(candidate, stepId, new Date().toISOString()),
      )
    } catch (cause) {
      setBindingError(describeFailure(cause))
    } finally {
      setBindingBusy(undefined)
    }
  }

  const unbind = async (binding: CapabilityBinding): Promise<void> => {
    setBindingBusy(binding.capabilityId)
    setBindingError(undefined)
    try {
      await onSetBinding(binding.stepId, null)
    } catch (cause) {
      setBindingError(describeFailure(cause))
    } finally {
      setBindingBusy(undefined)
    }
  }

  const currentBinding = stepId === '' ? undefined : process.bindings[stepId]
  const boundStepIds = new Set(Object.keys(process.bindings))
  const orderedSteps = process.nodes
  const bound = orderedSteps
    .map(node => process.bindings[node.id])
    .filter((binding): binding is CapabilityBinding => binding !== undefined)
  const okSources = result?.sources.filter(note => note.status === 'ok').length ?? 0

  return (
    <div className="tf-capability-panel">
      <div className="tf-capability-panel__head">
        <div>
          <div className="tf-capability-panel__eyebrow">需求与能力</div>
          <h3>把需求变成可执行的能力</h3>
        </div>
        <span className="tf-capability-panel__ladder">工具 → 技能 → 插件 → 市场 → 模型</span>
      </div>

      <label className="tf-field">
        <span>这段流程要解决什么</span>
        <textarea
          value={draft}
          onChange={event => updateDraft(event.target.value)}
          maxLength={8000}
          rows={4}
          readOnly={!editable}
          placeholder="例如：查询上海到釜山的海运费，比较三家货代的报价和船期"
        />
      </label>

      <div className="tf-capability-panel__controls">
        <label className="tf-capability-store-step">
          <span>绑定到</span>
          <select value={stepId} onChange={event => setStepId(event.target.value)}>
            <option value="">选择步骤（可先只解析）</option>
            {orderedSteps.map(node => (
              <option key={node.id} value={node.id}>
                {node.title.trim() || node.id}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="tf-button tf-button--primary"
          onClick={() => void run()}
          disabled={busy}
          aria-busy={busy}
        >
          {busy ? '解析中…' : '解析需求'}
        </button>
      </div>

      {error === undefined ? null : <p className="tf-capability-panel__error">{error}</p>}
      {bindingError === undefined ? null : (
        <p className="tf-capability-panel__error">{bindingError}</p>
      )}

      {result === undefined ? (
        <div className="tf-capability-panel__empty">
          <p>
            先查已安装的工具、技能和插件，再查配置好的插件市场；都没有时，
            由大模型直接实现或交给人工。工作台只记录选择，不会自动安装插件。
          </p>
          {bound.length === 0 ? null : (
            <p className="tf-capability-panel__empty-note">
              已绑定 {bound.length} 个步骤，可在下方解绑。
            </p>
          )}
        </div>
      ) : (
        <>
          <section className="tf-capability-result">
            <div className="tf-capability-result__head">
              <span className="tf-capability-result__intent">意图</span>
              <span className={`tf-capability-result__llm tf-capability-result__llm--${result.llm.status}`}>
                {llmLabel(result)}
              </span>
            </div>
            <p className="tf-capability-result__text">{result.intent}</p>
            {result.llm.message === undefined ? null : (
              <p className="tf-capability-result__message">{result.llm.message}</p>
            )}
            <div className="tf-capability-keywords">
              {result.keywords.map(keyword => (
                <span key={keyword}>{keyword}</span>
              ))}
            </div>
            {Object.keys(result.constraints).length === 0 ? null : (
              <dl className="tf-capability-constraints">
                {Object.entries(result.constraints).map(([key, value]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <details className="tf-capability-sources">
              <summary>来源 {okSources}/{result.sources.length}</summary>
              <ul>
                {result.sources.map(note => (
                  <li key={note.source} data-status={note.status}>
                    <span>{CAPABILITY_SOURCE_META[note.source].label}</span>
                    <small>{note.status === 'ok' ? `${note.count} 项` : note.status}</small>
                    {note.message === undefined ? null : <em>{note.message}</em>}
                  </li>
                ))}
              </ul>
            </details>
          </section>

          <section className="tf-capability-list">
            <div className="tf-capability-list__head">
              <span>候选能力</span>
              <span className="tf-num">{result.candidates.length}</span>
            </div>
            <ul>
              {result.candidates.map(candidate => (
                <CandidateRow
                  key={candidate.id}
                  candidate={candidate}
                  selected={stepId !== ''}
                  busy={bindingBusy !== undefined}
                  bound={currentBinding?.capabilityId === candidate.id}
                  onBind={() => { void bind(candidate) }}
                  onView={candidate.source === 'model' || candidate.source === 'human'
                    ? undefined
                    : () => onOpenPlugins(candidate.installTarget)}
                />
              ))}
            </ul>
            {stepId === '' ? (
              <p className="tf-capability-panel__hint">选择一个步骤后即可绑定候选能力。</p>
            ) : null}
          </section>
        </>
      )}

      <section className="tf-capability-bound">
        <div className="tf-capability-list__head">
          <span>已绑定能力</span>
          <span className="tf-num">{bound.length}</span>
        </div>
        {bound.length === 0 ? (
          <p className="tf-capability-panel__hint">还没有绑定。发布时会检查未解析的绑定。</p>
        ) : (
          <ul>
            {bound.map(binding => {
              const node = orderedSteps.find(item => item.id === binding.stepId)
              return (
                <li key={binding.stepId} className="tf-capability-bound__row">
                  <div>
                    <strong>{node?.title.trim() || binding.stepId}</strong>
                    <span>
                      {CAPABILITY_SOURCE_META[binding.source].label} · {binding.name}
                      {binding.resolved ? '' : ' · 未解析'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="tf-capability__link"
                    disabled={bindingBusy !== undefined}
                    onClick={() => { void unbind(binding) }}
                  >
                    解绑
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {boundStepIds.size > 0 ? (
          <p className="tf-capability-panel__hint">
            绑定只记录实现方式；市场能力仍需在插件页手动安装。
          </p>
        ) : null}
      </section>
    </div>
  )
}
