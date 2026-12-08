import {
  PRESET_IDS,
  presetIdFromSchema,
  presetMeta,
  presetRecordSchema,
  type QuotePayload,
} from '../../shared/presets'
import type {
  RunSummary,
  RunView,
  StepRun,
} from '../../shared/types'
import { PresetRecordView } from './PresetRecordView'
import { RunStatusPill, StepStatusBadge } from './RunStatusPill'

interface RunRecordsPanelProps {
  run?: RunView
  latestRun?: RunSummary
  hasPublished: boolean
  dirty: boolean
  onOpenRun: () => void
  onStart: () => void
}

const clockFormatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function formatClock(iso: string | undefined): string {
  if (iso === undefined) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : clockFormatter.format(date)
}

function pretty(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2) ?? ''
  } catch {
    return ''
  }
}

function QuoteTable({ records }: { records: RunView['records'] }) {
  return (
    <div className="tf-quote-table-wrap">
      <table className="tf-quote-table">
        <thead>
          <tr>
            <th>货代 / 船司</th>
            <th>价格</th>
            <th>航线</th>
            <th>船期</th>
            <th>时效</th>
            <th>目的港费用</th>
            <th>有效期</th>
          </tr>
        </thead>
        <tbody>
          {records.map(record => {
            const quote = record.payload as unknown as Partial<QuotePayload>
            const price = typeof quote.price === 'number' ? quote.price : undefined
            const currency = quote.currency === 'CNY' ? 'CNY' : 'USD'
            const validUntil = typeof quote.validUntil === 'string' ? quote.validUntil : ''
            const expired = validUntil !== '' && Date.parse(validUntil) < Date.now()
            return (
              <tr key={record.id}>
                <td>
                  {typeof quote.forwarder === 'string' ? quote.forwarder : '—'}
                  {typeof quote.carrier === 'string' && quote.carrier !== ''
                    ? <small>{quote.carrier}</small>
                    : null}
                </td>
                <td className="tf-quote-table__price tf-num">
                  {price === undefined ? '—' : `${currency} ${price.toLocaleString('zh-CN')}`}
                </td>
                <td>{typeof quote.route === 'string' ? quote.route : '—'}</td>
                <td>{typeof quote.schedule === 'string' ? quote.schedule : '—'}</td>
                <td className="tf-num">
                  {typeof quote.transitDays === 'number' ? `${quote.transitDays} 天` : '—'}
                </td>
                <td className="tf-num">
                  {typeof quote.destinationFee === 'number'
                    ? quote.destinationFee.toLocaleString('zh-CN')
                    : '—'}
                </td>
                <td className={expired ? 'is-expired' : undefined}>
                  {validUntil === '' ? '—' : validUntil}
                  {expired ? ' · 已过期' : ''}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function StepRecord({
  step,
  records,
  index,
}: {
  step: StepRun
  records: RunView['records']
  index: number
}) {
  const stepRecords = records.filter(record =>
    record.stepId === step.stepId && presetIdFromSchema(record.schemaId) === undefined)
  return (
    <li className={`tf-record-step tf-record-step--${step.status}`} data-status={step.status}>
      <div className="tf-record-step__head">
        <span className="tf-record-step__index tf-num">{String(index + 1).padStart(2, '0')}</span>
        <div className="tf-record-step__title">
          <strong>{step.title}</strong>
          <span>{formatClock(step.startedAt)} · 第 {step.attempt} 次</span>
        </div>
        <StepStatusBadge status={step.status} progress={step.progress?.percent} />
      </div>

      {step.logs.length > 0 ? (
        <details className="tf-record-logs">
          <summary>日志 {step.logs.length}</summary>
          <ol>
            {step.logs.map((entry, logIndex) => (
              <li key={`${entry.at}-${logIndex}`} data-level={entry.level}>
                <time>{formatClock(entry.at)}</time>
                <span>{entry.text}</span>
              </li>
            ))}
          </ol>
        </details>
      ) : null}

      {step.output !== undefined ? (
        <details className="tf-record-output">
          <summary>输出</summary>
          <pre>{pretty(step.output)}</pre>
        </details>
      ) : null}

      {step.error !== undefined ? (
        <p className="tf-record-error" role="status">
          {step.error.code} · {step.error.message}
        </p>
      ) : null}

      {step.input !== undefined ? (
        <div className="tf-record-input">
          <div>提交内容</div>
          <pre>{pretty(step.input)}</pre>
        </div>
      ) : null}

      {stepRecords.map(record => (
        <div key={record.id} className="tf-record-input">
          <div>{record.schemaId} · {formatClock(record.createdAt)}</div>
          <pre>{pretty(record.payload)}</pre>
        </div>
      ))}
    </li>
  )
}

export function RunRecordsPanel({
  run,
  latestRun,
  hasPublished,
  dirty,
  onOpenRun,
  onStart,
}: RunRecordsPanelProps) {
  if (run === undefined) {
    if (latestRun === undefined) {
      return (
        <div className="tf-records">
          <h3>运行记录</h3>
          <p>模拟运行、人工输入和 Agent 输出会按时间排列在这里。</p>
          <div className="tf-records__empty">
            <span>{hasPublished ? '这个流程还没有运行过。' : '先发布流程，才能开始运行。'}</span>
            {hasPublished ? (
              <button type="button" className="tf-button tf-button--primary" onClick={onStart}>
                开始模拟运行
              </button>
            ) : null}
          </div>
          {dirty ? <p className="tf-records__note">运行使用已发布快照，不包含当前未保存修改。</p> : null}
        </div>
      )
    }

    return (
      <div className="tf-records">
        <div className="tf-records__head">
          <div>
            <div className="tf-records__eyebrow">最近运行</div>
            <h3>运行详情载入中</h3>
          </div>
          <RunStatusPill status={latestRun.status} progress={latestRun.progress} />
        </div>
        <p className="tf-records__note">
          已运行 {latestRun.succeededSteps}/{latestRun.totalSteps} 步 · 开始于 {formatClock(latestRun.startedAt)}
        </p>
        <button type="button" className="tf-button" onClick={onOpenRun}>
          在专注视图打开
        </button>
      </div>
    )
  }

  const succeeded = run.steps.filter(step => step.status === 'succeeded').length
  const presetRecords = run.records.filter(
    record => presetIdFromSchema(record.schemaId) !== undefined,
  )
  const genericRecords = run.records.filter(
    record => presetIdFromSchema(record.schemaId) === undefined,
  )
  const presetsPlanned = PRESET_IDS.some(presetId => run.steps.some(
    step => run.presetPlan.steps[step.stepId]?.[presetId],
  ))
  return (
    <div className="tf-records">
      <div className="tf-records__head">
        <div>
          <div className="tf-records__eyebrow">运行 v{run.processVersion}</div>
          <h3>{succeeded}/{run.steps.length} 步完成</h3>
        </div>
        <RunStatusPill status={run.status} progress={Math.round((succeeded / Math.max(run.steps.length, 1)) * 100)} />
      </div>

      <div className="tf-records__meta">
        <span>开始 {formatClock(run.startedAt)}</span>
        <span>结束 {formatClock(run.endedAt)}</span>
        <button type="button" className="tf-inspector__export" onClick={onOpenRun}>
          打开专注视图
        </button>
      </div>

      {run.error !== undefined ? (
        <p className="tf-records__error" role="status">
          {run.error.code} · {run.error.message}
        </p>
      ) : null}

      <section className="tf-records__section">
        <div className="tf-records__section-head">
          <span>信息收集</span>
          <span className="tf-num">{presetRecords.length}</span>
        </div>
        {presetRecords.length === 0 ? (
          <p className="tf-records__note">
            {presetsPlanned
              ? '本次运行还没有生成信息收集记录。'
              : '本次运行没有启用信息收集项。'}
          </p>
        ) : (
          <>
            {presetRecords.some(record => record.schemaId === presetRecordSchema('quote')) ? (
              <QuoteTable records={presetRecords.filter(
                record => record.schemaId === presetRecordSchema('quote'),
              )} />
            ) : null}
            <div className="tf-preset-record-list">
              {presetRecords
                .filter(record => record.schemaId !== presetRecordSchema('quote'))
                .map(record => {
                  const presetId = presetIdFromSchema(record.schemaId)
                  if (presetId === undefined) return null
                  const step = run.steps.find(item => item.stepId === record.stepId)
                  return (
                    <details key={record.id} className="tf-run-preset-record">
                      <summary>
                        <span>{presetMeta(presetId).name}</span>
                        <small>{step?.title ?? record.stepId} · {formatClock(record.createdAt)}</small>
                        {record.files.length > 0 ? (
                          <small>{record.files.length} 个附件</small>
                        ) : null}
                      </summary>
                      <PresetRecordView
                        schemaId={record.schemaId}
                        payload={record.payload}
                        files={record.files}
                      />
                    </details>
                  )
                })}
            </div>
          </>
        )}
      </section>

      <section className="tf-records__section">
        <div className="tf-records__section-head">
          <span>执行顺序</span>
          <span className="tf-num">{run.steps.length} 步</span>
        </div>
        <ol className="tf-record-steps">
          {run.steps.map((step, index) => (
            <StepRecord
              key={step.stepId}
              step={step}
              records={run.records}
              index={index}
            />
          ))}
        </ol>
      </section>

      <section className="tf-records__section">
        <div className="tf-records__section-head">
          <span>已收集记录</span>
          <span className="tf-num">{genericRecords.length}</span>
        </div>
        {genericRecords.length === 0 ? (
          <p className="tf-records__note">本次运行还没有人工输入或外部记录。</p>
        ) : (
          <ul className="tf-record-list">
            {genericRecords.map(record => {
              const step = run.steps.find(item => item.stepId === record.stepId)
              return (
                <li key={record.id}>
                  <div className="tf-record-list__head">
                    <strong>{record.schemaId}</strong>
                    <span>{step?.title ?? record.stepId} · {formatClock(record.createdAt)}</span>
                  </div>
                  <pre>{pretty(record.payload)}</pre>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {dirty ? (
        <p className="tf-records__note">运行使用已发布快照，不包含当前未保存修改。</p>
      ) : null}
    </div>
  )
}
