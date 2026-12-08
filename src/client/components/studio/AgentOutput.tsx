import { useEffect, useMemo, useState } from 'react'
import {
  MarkdownText,
  type MarkdownLabels,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { isRecord } from '../../../shared/studio'
import { StudioIcon } from './StudioIcon'

export interface AgentOutputCall {
  readonly name: string
  readonly status: string
  readonly arguments: string
  readonly result: string
  readonly error: string
}

export interface AgentOutputData {
  readonly text: string
  readonly model?: {
    readonly provider: string
    readonly model: string
    readonly reasoningEffort?: string
  }
  readonly toolCalls: readonly AgentOutputCall[]
  readonly data?: Record<string, unknown>
}

const LABELS: MarkdownLabels = {
  code: {
    copyLabel: '复制',
    copiedLabel: '已复制',
    toolbarLabels: {
      codeLabel: '代码',
      wrapLabel: '自动换行',
      unwrapLabel: '取消换行',
    },
  },
  footnotes: '脚注',
}

export function readAgentOutput(value: unknown): AgentOutputData | undefined {
  if (!isRecord(value) || typeof value.text !== 'string') return undefined
  if (value.agent !== 'dsh' && value.simulated === true) return undefined
  const rawModel = isRecord(value.model) ? value.model : undefined
  const model = rawModel !== undefined
    && typeof rawModel.provider === 'string'
    && typeof rawModel.model === 'string'
    ? {
        provider: rawModel.provider,
        model: rawModel.model,
        ...(typeof rawModel.reasoningEffort === 'string'
          ? { reasoningEffort: rawModel.reasoningEffort }
          : {}),
      }
    : undefined
  const toolCalls = Array.isArray(value.toolCalls)
    ? value.toolCalls.filter(isRecord).map(call => ({
        name: typeof call.name === 'string' ? call.name : 'tool',
        status: typeof call.status === 'string' ? call.status : 'completed',
        arguments: typeof call.arguments === 'string' ? call.arguments : '',
        result: typeof call.result === 'string' ? call.result : '',
        error: typeof call.error === 'string' ? call.error : '',
      }))
    : []
  return {
    text: value.text,
    ...(model === undefined ? {} : { model }),
    toolCalls,
    ...(isRecord(value.data) ? { data: value.data } : {}),
  }
}

function formatStructuredValue(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return String(value)
  }
}

interface AgentOutputProps {
  data: AgentOutputData
  title?: string
  compact?: boolean
}

export function AgentOutput({ data, title = 'Agent 执行结果', compact = false }: AgentOutputProps) {
  const [open, setOpen] = useState(false)
  const modelLabel = useMemo(() => {
    if (data.model === undefined) return 'DSH Agent'
    return `${data.model.provider}/${data.model.model}`
      + (data.model.reasoningEffort === undefined ? '' : ` · ${data.model.reasoningEffort}`)
  }, [data.model])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <div className={`tf-agent-output${compact ? ' is-compact' : ''}`}>
        <div className="tf-agent-output__head">
          <span className="tf-agent-output__mark"><StudioIcon name="spark" size={13} /></span>
          <strong>{title}</strong>
          <span className="tf-agent-output__model">{modelLabel}</span>
          <span className="tf-agent-output__tools tf-num">
            {data.toolCalls.length === 0 ? '无工具调用' : `${data.toolCalls.length} 次工具调用`}
          </span>
          <button
            type="button"
            className="tf-agent-output__expand"
            onClick={() => setOpen(true)}
            title="放大查看 Markdown"
          >
            <StudioIcon name="fit" size={13} />
            放大
          </button>
        </div>
        {data.data === undefined ? (
          <div className="tf-agent-output__markdown">
            <MarkdownText text={data.text} labels={LABELS} variant="compact" />
          </div>
        ) : (
          <div className="tf-agent-output__structured">
            <div className="tf-agent-output__fields">
              {Object.entries(data.data).map(([key, value]) => (
                <div className="tf-agent-output__field" key={key}>
                  <span>{key}</span>
                  <strong>{formatStructuredValue(value)}</strong>
                </div>
              ))}
            </div>
            <details className="tf-agent-output__raw">
              <summary>查看原始 JSON</summary>
              <pre>{JSON.stringify(data.data, null, 2)}</pre>
            </details>
          </div>
        )}
        {data.toolCalls.length > 0 && (
          <div className="tf-agent-output__calls">
            {data.toolCalls.slice(0, compact ? 4 : 12).map((call, index) => (
              <details className={`tf-agent-call is-${call.status}`} key={`${call.name}-${index}`}>
                <summary>
                  <span className="tf-agent-call__dot" />
                  <strong>{call.name}</strong>
                  <span>{call.status === 'failed' ? '失败' : call.status === 'running' ? '执行中' : '完成'}</span>
                </summary>
                {call.arguments !== '' && <pre>{call.arguments.slice(0, 2_000)}</pre>}
                {call.result !== '' && <pre>{call.result.slice(0, 2_000)}</pre>}
                {call.error !== '' && <pre className="is-error">{call.error.slice(0, 2_000)}</pre>}
              </details>
            ))}
            {compact && data.toolCalls.length > 4 && (
              <span className="tf-agent-result__more">另有 {data.toolCalls.length - 4} 次调用，点击放大查看</span>
            )}
          </div>
        )}
      </div>

      {open && (
        <div
          className="tf-agent-preview-overlay"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget) setOpen(false)
          }}
        >
          <section className="tf-agent-preview" role="dialog" aria-modal="true" aria-label={title}>
            <header className="tf-agent-preview__head">
              <div>
                <span className="tf-agent-preview__eyebrow">Agent output</span>
                <strong>{title}</strong>
                <em>{modelLabel} · {data.toolCalls.length} 次工具调用</em>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="关闭预览">
                <StudioIcon name="close" size={16} />
              </button>
            </header>
            <div className="tf-agent-preview__body">
              {data.data === undefined ? (
                <MarkdownText text={data.text} labels={LABELS} variant="body" />
              ) : (
                <div className="tf-agent-output__structured is-preview">
                  <div className="tf-agent-output__fields">
                    {Object.entries(data.data).map(([key, value]) => (
                      <div className="tf-agent-output__field" key={key}>
                        <span>{key}</span>
                        <strong>{formatStructuredValue(value)}</strong>
                      </div>
                    ))}
                  </div>
                  <details className="tf-agent-output__raw" open>
                    <summary>原始 JSON</summary>
                    <pre>{JSON.stringify(data.data, null, 2)}</pre>
                  </details>
                </div>
              )}
              {data.toolCalls.length > 0 && (
                <div className="tf-agent-output__calls tf-agent-preview__calls">
                  {data.toolCalls.map((call, index) => (
                    <details className={`tf-agent-call is-${call.status}`} key={`${call.name}-preview-${index}`}>
                      <summary>
                        <span className="tf-agent-call__dot" />
                        <strong>{call.name}</strong>
                        <span>{call.status === 'failed' ? '失败' : '完成'}</span>
                      </summary>
                      {call.arguments !== '' && <pre>{call.arguments.slice(0, 8_000)}</pre>}
                      {call.result !== '' && <pre>{call.result.slice(0, 8_000)}</pre>}
                      {call.error !== '' && <pre className="is-error">{call.error.slice(0, 8_000)}</pre>}
                    </details>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  )
}
