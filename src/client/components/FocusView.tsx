import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { presetIdFromSchema } from '../../shared/presets'
import { isActiveRunStatus } from '../../shared/run'
import type {
  PresetId,
  ProcessPresetMap,
  ProcessRecord,
  RecordFile,
  RunSummary,
  RunView,
  StepRun,
} from '../../shared/types'
import { describeError } from '../data/errors'
import { stepKindLabel } from '../step-kinds'
import type { ConnectionState } from '../data/events'
import type { RunAction } from '../data/useRun'
import type { LoadState } from '../data/useWorkbench'
import { PresetSettings } from './PresetSettings'
import { RouteSketch } from './RouteSketch'
import { RunControls } from './RunControls'
import { RunPresetPanel } from './RunPresetPanel'
import {
  RunStatusPill,
  RunStatusStamp,
  StepStatusBadge,
  stepStatusLabel,
} from './RunStatusPill'

interface FocusViewProps {
  state: LoadState
  selected: ProcessRecord | undefined
  run: RunView | undefined
  latestRun: RunSummary | undefined
  history: readonly RunSummary[]
  loading: boolean
  error: string | undefined
  connection: ConnectionState
  pendingAction: RunAction | undefined
  dirty: boolean
  presetBusy: boolean
  presetError: string | undefined
  onTogglePresets: (next: ProcessPresetMap) => void
  onAddRecord: (
    stepId: string,
    presetId: PresetId,
    payload: Record<string, unknown>,
    files?: readonly RecordFile[],
  ) => Promise<boolean>
  onRetry: () => void
  onRefreshRun: () => void
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onCancel: () => void
  onSubmitInput: (stepId: string, input: Record<string, unknown>) => Promise<void>
  onSelectRun: (runId: string) => void
  onOpenPro: () => void
}

const clockFormatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const dayFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
})

function formatClock(iso: string | undefined): string {
  if (iso === undefined) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : clockFormatter.format(date)
}

function formatDay(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : dayFormatter.format(date)
}

function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function pretty(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2) ?? ''
  } catch {
    return ''
  }
}

function lastActivityAt(run: RunView): number {
  let latest = Date.parse(run.startedAt)
  if (Number.isNaN(latest)) latest = 0
  for (const step of run.steps) {
    for (const value of [step.startedAt, step.endedAt, ...step.logs.map(entry => entry.at)]) {
      if (value === undefined) continue
      const parsed = Date.parse(value)
      if (!Number.isNaN(parsed) && parsed > latest) latest = parsed
    }
  }
  return latest
}

function useElapsed(run: RunView | undefined): number {
  const [tick, setTick] = useState(() => Date.now())
  const active = run?.status === 'running' || run?.status === 'queued'
  useEffect(() => {
    setTick(Date.now())
  }, [run?.id])
  useEffect(() => {
    if (!active) return undefined
    const timer = window.setInterval(() => setTick(Date.now()), 1_000)
    return () => window.clearInterval(timer)
  }, [active, run?.id])

  if (run === undefined) return 0
  const start = Date.parse(run.startedAt)
  const end = run.endedAt !== undefined
    ? Date.parse(run.endedAt)
    : run.status === 'paused' || run.status === 'interrupted'
      ? lastActivityAt(run)
      : tick
  if (Number.isNaN(start) || Number.isNaN(end)) return 0
  return Math.max(0, end - start)
}

function currentStepOf(run: RunView): StepRun | undefined {
  return run.steps.find(step => step.status === 'running')
    ?? run.steps.find(step => step.status === 'awaiting-input')
    ?? run.steps.find(step => step.status === 'pending')
    ?? run.steps.find(step => step.status === 'failed')
    ?? run.steps.find(step => step.status === 'skipped')
    ?? [...run.steps].reverse().find(step => step.status === 'succeeded')
    ?? run.steps[0]
}

function RunRail({
  run,
  currentId,
  pickedId,
  onPick,
}: {
  run: RunView
  currentId: string | undefined
  pickedId: string | undefined
  onPick: (stepId: string) => void
}) {
  return (
    <nav className="tf-run-rail" aria-label="运行步骤">
      <div className="tf-run-rail__line" aria-hidden="true" />
      {run.steps.map((step, index) => (
        <button
          key={step.stepId}
          type="button"
          className="tf-run-rail__step"
          data-status={step.status}
          data-current={step.stepId === currentId ? 'true' : undefined}
          data-picked={step.stepId === pickedId ? 'true' : undefined}
          aria-current={step.stepId === currentId ? 'step' : undefined}
          aria-pressed={step.stepId === pickedId}
          title={`${stepStatusLabel(step.status)} · ${step.title}`}
          onClick={() => onPick(step.stepId)}
        >
          <span className="tf-run-rail__index tf-num">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="tf-run-rail__dot" aria-hidden="true"><i /></span>
          <span className="tf-run-rail__label">{step.title}</span>
        </button>
      ))}
    </nav>
  )
}

function RunHistory({
  history,
  activeId,
  onSelect,
}: {
  history: readonly RunSummary[]
  activeId: string | undefined
  onSelect: (runId: string) => void
}) {
  const visible = history.slice(0, 6)
  return (
    <section className="tf-run-history">
      <div className="tf-run-history__head">
        <h2>最近运行</h2>
        <span className="tf-num">{history.length}</span>
      </div>
      {visible.length === 0 ? (
        <p className="tf-run-history__empty">还没有运行记录。</p>
      ) : (
        <ul>
          {visible.map(item => (
            <li key={item.id}>
              <button
                type="button"
                className="tf-run-history__item"
                data-active={item.id === activeId ? 'true' : undefined}
                onClick={() => onSelect(item.id)}
              >
                <RunStatusPill status={item.status} />
                <span className="tf-run-history__when">
                  {formatDay(item.startedAt)} {formatClock(item.startedAt)}
                </span>
                <span className="tf-run-history__count tf-num">
                  {item.succeededSteps}/{item.totalSteps}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function StartPanel({
  selected,
  dirty,
  busy,
  onStart,
  onOpenPro,
}: {
  selected: ProcessRecord
  dirty: boolean
  busy: boolean
  onStart: () => void
  onOpenPro: () => void
}) {
  const published = selected.published
  return (
    <section className="tf-run-start">
      <div className="tf-run-start__eyebrow">准备运行</div>
      <h2>{published === null ? '先发布这个流程' : '从已发布快照开始'}</h2>
      <p>
        {published === null
          ? '运行只使用已发布版本。回到专业视图发布后，再回来开始模拟运行。'
          : '模拟运行会按执行顺序逐步推进。人工步骤与外部等待会停下来，等待你提交后继续。'}
      </p>

      <dl className="tf-run-start__meta">
        <div>
          <dt>发布版本</dt>
          <dd className="tf-num">{published === null ? '—' : `v${published.version}`}</dd>
        </div>
        <div>
          <dt>步骤</dt>
          <dd className="tf-num">{published?.nodes.length ?? selected.nodes.length}</dd>
        </div>
        <div>
          <dt>航线</dt>
          <dd>
            {selected.lane.origin || '起运港'} → {selected.lane.destination || '目的港'}
          </dd>
        </div>
      </dl>

      {published === null ? (
        <button type="button" className="tf-button tf-button--primary" onClick={onOpenPro}>
          返回专业视图发布
        </button>
      ) : (
        <button
          type="button"
          className="tf-run-start__button"
          onClick={onStart}
          disabled={busy}
        >
          {busy ? '正在启动…' : '开始模拟运行'}
        </button>
      )}

      {dirty ? (
        <p className="tf-run__dirty">
          当前有未保存修改。运行使用已发布快照，不包含这些修改。
        </p>
      ) : null}
    </section>
  )
}

function StepRecords({
  step,
  run,
}: {
  step: StepRun
  run: RunView
}) {
  const records = run.records.filter(record =>
    record.stepId === step.stepId && presetIdFromSchema(record.schemaId) === undefined)
  if (records.length === 0 && step.output === undefined && step.input === undefined) {
    return null
  }
  return (
    <section className="tf-run-records">
      {step.input !== undefined ? (
        <details>
          <summary>提交内容</summary>
          <pre>{pretty(step.input)}</pre>
        </details>
      ) : null}
      {step.output !== undefined ? (
        <details>
          <summary>步骤输出</summary>
          <pre>{pretty(step.output)}</pre>
        </details>
      ) : null}
      {records.map(record => (
        <details key={record.id}>
          <summary>
            {record.schemaId} · {formatClock(record.createdAt)}
          </summary>
          <pre>{pretty(record.payload)}</pre>
        </details>
      ))}
    </section>
  )
}

export function FocusView({
  state,
  selected,
  run,
  latestRun,
  history,
  loading,
  error,
  connection,
  pendingAction,
  dirty,
  presetBusy,
  presetError,
  onTogglePresets,
  onAddRecord,
  onRetry,
  onRefreshRun,
  onStart,
  onPause,
  onResume,
  onCancel,
  onSubmitInput,
  onSelectRun,
  onOpenPro,
}: FocusViewProps) {
  const [pickedStepId, setPickedStepId] = useState<string>()
  const [text, setText] = useState('')
  const logRef = useRef<HTMLOListElement>(null)
  const inputId = useId()
  const elapsed = useElapsed(run)

  const currentStep = run === undefined ? undefined : currentStepOf(run)
  const displayStep = run === undefined
    ? undefined
    : run.steps.find(step => step.stepId === pickedStepId) ?? currentStep
  const displayNode = run === undefined || displayStep === undefined
    ? undefined
    : run.definition.nodes.find(node => node.id === displayStep.stepId)
  const displayIndex = run !== undefined && displayStep !== undefined
    ? run.steps.findIndex(step => step.stepId === displayStep.stepId)
    : -1
  const isCurrent = displayStep !== undefined && displayStep.stepId === currentStep?.stepId
  const stepLogs = displayStep?.logs ?? []
  const awaitingInput = run?.status === 'running'
    && displayStep?.status === 'awaiting-input'
  const busy = pendingAction !== undefined

  useEffect(() => {
    setPickedStepId(undefined)
    setText('')
  }, [run?.id])

  useEffect(() => {
    setText('')
  }, [displayStep?.stepId, displayStep?.status])

  useEffect(() => {
    const element = logRef.current
    if (element === null) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.scrollTo({
      top: element.scrollHeight,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [stepLogs.length, displayStep?.stepId])

  const waitingLabel = useMemo(() => {
    if (run === undefined) return undefined
    if (run.status === 'running' && run.pauseRequested) return '正在暂停…'
    if (run.status === 'interrupted') return '已中断'
    return undefined
  }, [run])

  if (state.status === 'loading') {
    return (
      <main className="tf-run" aria-busy="true" aria-label="运行工作单加载中">
        <div className="tf-run__sheet">
          <span className="tf-skeleton tf-focus__skeleton" />
          <span className="tf-skeleton tf-focus__skeleton" />
          <span className="tf-skeleton tf-focus__skeleton" />
        </div>
      </main>
    )
  }

  if (state.status === 'error') {
    return (
      <main className="tf-run">
        <div className="tf-state" role="alert">
          <h2>无法加载工作单</h2>
          <p>{describeError(state.code)}</p>
          <button type="button" className="tf-button" onClick={onRetry}>
            重试
          </button>
        </div>
      </main>
    )
  }

  if (selected === undefined) {
    return (
      <main className="tf-run">
        <div className="tf-state">
          <h2>还没有可运行的流程</h2>
          <p>回到专业视图新建或选择一个流程。</p>
          <button type="button" className="tf-button" onClick={onOpenPro}>
            返回专业视图
          </button>
        </div>
      </main>
    )
  }

  const runStatus = run?.status ?? latestRun?.status
  const succeeded = run?.steps.filter(step => step.status === 'succeeded').length
    ?? latestRun?.succeededSteps
    ?? 0
  const total = run?.steps.length ?? latestRun?.totalSteps ?? 0
  const progress = total === 0 ? 0 : Math.round((succeeded / total) * 100)
  const runIsActive = run !== undefined && isActiveRunStatus(run.status)
  const newerRun = run !== undefined && latestRun !== undefined
    && latestRun.id !== run.id
    && latestRun.startedAt > run.startedAt
    ? latestRun
    : undefined

  return (
    <main className="tf-run" aria-label="运行工作单">
      <article className="tf-run__sheet">
        <header className="tf-run__head">
          <div className="tf-run__identity">
            <div className="tf-run__eyebrow">运行工作单 · 专注视图</div>
            <h1>{selected.name}</h1>
            <p>
              {selected.lane.origin || '起运港'} → {selected.lane.destination || '目的港'}
              {selected.lane.commodity.trim() === '' ? '' : ` · ${selected.lane.commodity}`}
              {' · '}
              {selected.published === null
                ? '尚未发布'
                : `已发布 v${selected.published.version}`}
            </p>
          </div>
          <div className="tf-run__head-side">
            <div aria-live="polite">
              {runStatus === undefined ? (
                <span className="tf-run__idle-stamp">尚未运行</span>
              ) : (
                <RunStatusStamp status={runStatus} label={waitingLabel} />
              )}
            </div>
            <button type="button" className="tf-run__back" onClick={onOpenPro}>
              返回专业视图
            </button>
          </div>
        </header>

        {error !== undefined ? (
          <div className="tf-run__error" role="alert">
            <span>{error}</span>
            <button type="button" className="tf-button tf-button--small" onClick={onRefreshRun}>
              重试
            </button>
          </div>
        ) : null}

        {run !== undefined && connection === 'offline' && runIsActive ? (
          <div className="tf-run__stale" role="status">
            <span>运行连接中断，当前显示最后一次同步的状态。</span>
            <button type="button" className="tf-button tf-button--small" onClick={onRefreshRun}>
              重新连接
            </button>
          </div>
        ) : null}

        {newerRun !== undefined ? (
          <div className="tf-run__newer" role="status">
            <span>这个流程有新的运行：</span>
            <RunStatusPill status={newerRun.status} progress={newerRun.progress} />
            <button type="button" className="tf-button tf-button--small" onClick={() => onSelectRun(newerRun.id)}>
              查看最新运行
            </button>
          </div>
        ) : null}

        {run?.status === 'failed' ? (
          <div className="tf-run__banner tf-run__banner--failed" role="status">
            <strong>运行失败</strong>
            <span>{run.error?.message ?? '有步骤执行失败，后续步骤没有执行。'}</span>
          </div>
        ) : null}

        {run?.status === 'interrupted' ? (
          <div className="tf-run__banner tf-run__banner--interrupted" role="status">
            <strong>运行已中断</strong>
            <span>继续运行会从第一个未完成的步骤重新开始，已完成的步骤会保留。</span>
          </div>
        ) : null}

        {run?.status === 'cancelled' ? (
          <div className="tf-run__banner tf-run__banner--cancelled" role="status">
            <strong>运行已取消</strong>
            <span>未完成的步骤已跳过。可以重新运行，历史记录会保留。</span>
          </div>
        ) : null}

        {run !== undefined ? (
          <>
            <div className="tf-run__summary">
              <span className="tf-run__progress-label tf-num">
                已完成 {succeeded}/{total}
              </span>
              <span className="tf-run__elapsed tf-num">{formatDuration(elapsed)}</span>
              {runIsActive ? (
                <span className="tf-run__live" data-state={connection}>
                  <i aria-hidden="true" />
                  {connection === 'online' ? '运行实时更新' : connection === 'offline' ? '运行连接中断' : '正在连接运行'}
                </span>
              ) : (
                <span className="tf-run__ended">运行已结束</span>
              )}
            </div>
            <div
              className="tf-run__progress"
              data-live={runIsActive ? 'true' : undefined}
              role="progressbar"
              aria-label="运行进度"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <span style={{ width: `${progress}%` }} />
            </div>

            <RunRail
              run={run}
              currentId={currentStep?.stepId}
              pickedId={displayStep?.stepId}
              onPick={setPickedStepId}
            />

            <div className="tf-run__body">
              <section className="tf-run-main">
                {displayStep === undefined ? (
                  <p className="tf-run-main__empty">这次运行没有步骤。</p>
                ) : (
                  <>
                    <div className="tf-run-main__head">
                      <div>
                        <div className="tf-run-main__eyebrow">
                          步骤 {displayIndex + 1} / {run.steps.length} · {stepKindLabel(displayStep.kind)}
                        </div>
                        <h2>{displayStep.title}</h2>
                      </div>
                      <div className="tf-run-main__status">
                        <StepStatusBadge
                          status={displayStep.status}
                          progress={displayStep.progress?.percent}
                        />
                        {isCurrent ? null : (
                          <button
                            type="button"
                            className="tf-run-main__follow"
                            onClick={() => setPickedStepId(undefined)}
                          >
                            跟随当前
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="tf-run-main__meta">
                      <span>开始 {formatClock(displayStep.startedAt)}</span>
                      <span>结束 {formatClock(displayStep.endedAt)}</span>
                      <span>第 {displayStep.attempt} 次执行</span>
                    </div>

                    {displayStep.progress?.label !== undefined && displayStep.status === 'running' ? (
                      <div className="tf-run-main__phase">{displayStep.progress.label}</div>
                    ) : null}

                    {displayNode !== undefined && displayNode.description.trim() !== '' ? (
                      <p className="tf-run-main__desc">{displayNode.description}</p>
                    ) : null}

                    {displayNode !== undefined && displayNode.requirement.trim() !== '' ? (
                      <div className="tf-run-main__requirement">
                        <span>执行需求</span>
                        <p>{displayNode.requirement}</p>
                      </div>
                    ) : null}

                    {displayStep.kind === 'agent' && displayStep.prompt === undefined ? (
                      <p className="tf-run-main__note">这是模拟 Agent，不会调用真实模型或工具。</p>
                    ) : null}

                    {displayStep.error !== undefined ? (
                      <p className="tf-run-main__failure" role="status">
                        {displayStep.error.code} · {displayStep.error.message}
                      </p>
                    ) : null}

                    {awaitingInput ? (
                      <form
                        className="tf-run-form"
                        onSubmit={event => {
                          event.preventDefault()
                          const trimmed = text.trim()
                          if (displayStep.kind === 'human' && trimmed === '') return
                          void onSubmitInput(
                            displayStep.stepId,
                            displayStep.kind === 'human'
                              ? { text: trimmed }
                              : trimmed === '' ? {} : { note: trimmed },
                          )
                        }}
                      >
                        <label htmlFor={inputId}>
                          {displayStep.kind === 'human' ? '处理结果' : '进展说明（可选）'}
                        </label>
                        <textarea
                          id={inputId}
                          value={text}
                          onChange={event => setText(event.target.value)}
                          rows={3}
                          maxLength={4_000}
                          placeholder={displayStep.kind === 'human'
                            ? '写下这一步的处理结果，提交后继续'
                            : '记录外部进展，或留空直接推进'}
                          disabled={busy}
                        />
                        <div className="tf-run-form__actions">
                          <span>提交后写入本次运行记录。</span>
                          <button
                            type="submit"
                            className="tf-button tf-button--primary"
                            disabled={busy || (displayStep.kind === 'human' && text.trim() === '')}
                          >
                            {busy
                              ? '提交中…'
                              : displayStep.kind === 'human' ? '提交并继续' : '记录进展并推进'}
                          </button>
                        </div>
                      </form>
                    ) : null}

                    {run.status === 'paused' && displayStep.status === 'awaiting-input' ? (
                      <p className="tf-run-main__note">
                        运行已暂停。继续运行后，就可以提交这一步。
                      </p>
                    ) : null}

                    {run.status === 'interrupted' && displayStep.status === 'pending' ? (
                      <p className="tf-run-main__note">
                        运行在 Host 重启时中断。继续运行会从这里重新开始。
                      </p>
                    ) : null}

                    {run.status === 'paused' && isCurrent && displayStep.status === 'pending' ? (
                      <p className="tf-run-main__note">运行已暂停在步骤边界。</p>
                    ) : null}

                    {displayStep.prompt !== undefined && displayStep.status === 'awaiting-input'
                      && run.status !== 'running' ? (
                        <p className="tf-run-main__prompt">{displayStep.prompt.text}</p>
                      ) : null}

                    <section className="tf-run-logs" aria-label="执行日志">
                      <div className="tf-run-logs__head">
                        <span>执行日志</span>
                        <span className="tf-num">{stepLogs.length}</span>
                      </div>
                      {stepLogs.length === 0 ? (
                        <p className="tf-run-logs__empty">还没有日志。</p>
                      ) : (
                        <ol ref={logRef}>
                          {stepLogs.map((entry, index) => (
                            <li key={`${entry.at}-${index}`} data-level={entry.level}>
                              <time>{formatClock(entry.at)}</time>
                              <span>{entry.text}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </section>

                    <RunPresetPanel
                      key={`${run.id}:${displayStep.stepId}`}
                      run={run}
                      step={displayStep}
                      busy={busy}
                      onAddRecord={onAddRecord}
                    />

                    <StepRecords step={displayStep} run={run} />

                    {run.status === 'completed' && displayStep.status === 'succeeded'
                      && displayIndex === run.steps.length - 1 ? (
                        <div className="tf-run-main__done" role="status">
                          <strong>这次运行已完成</strong>
                          <span>共 {run.steps.length} 步 · 用时 {formatDuration(elapsed)}</span>
                        </div>
                      ) : null}
                  </>
                )}
              </section>

              <aside className="tf-run-side">
                <RunControls
                  status={run.status}
                  hasPublished={selected.published !== null}
                  busy={busy}
                  pauseRequested={run.pauseRequested}
                  onStart={onStart}
                  onPause={onPause}
                  onResume={onResume}
                  onCancel={onCancel}
                />

                <dl className="tf-run-stats">
                  <div>
                    <dt>总步数</dt>
                    <dd className="tf-num">{run.steps.length}</dd>
                  </div>
                  <div>
                    <dt>已完成</dt>
                    <dd className="tf-num">{succeeded}</dd>
                  </div>
                  <div>
                    <dt>用时</dt>
                    <dd className="tf-num">{formatDuration(elapsed)}</dd>
                  </div>
                  <div>
                    <dt>快照</dt>
                    <dd className="tf-num">v{run.processVersion}</dd>
                  </div>
                </dl>

                <RouteSketch
                  origin={run.definition.lane.origin}
                  destination={run.definition.lane.destination}
                />

                <RunHistory
                  history={history}
                  activeId={run.id}
                  onSelect={onSelectRun}
                />

                <PresetSettings
                  presets={selected.presets}
                  busy={presetBusy}
                  error={presetError}
                  compact
                  onChange={onTogglePresets}
                />
                <p className="tf-run__preset-note">
                  修改默认收集项只影响下一次运行；本次运行使用启动时的设置。
                </p>

                {dirty ? (
                  <p className="tf-run__dirty">
                    当前草稿有未保存修改；这次运行使用已发布快照。
                  </p>
                ) : null}
              </aside>
            </div>
          </>
        ) : (
          <div className="tf-run__body tf-run__body--start">
            <div>
              {loading ? (
                <div className="tf-run__loading" aria-busy="true">
                  <span className="tf-skeleton" />
                  <span className="tf-skeleton" />
                  <span className="tf-skeleton" />
                </div>
              ) : latestRun === undefined ? (
                <StartPanel
                  selected={selected}
                  dirty={dirty}
                  busy={busy}
                  onStart={onStart}
                  onOpenPro={onOpenPro}
                />
              ) : (
                <section className="tf-run-start">
                  <div className="tf-run-start__eyebrow">最近运行</div>
                  <h2>正在载入运行详情</h2>
                  <p>
                    已运行 {latestRun.succeededSteps}/{latestRun.totalSteps} 步 · 开始于{' '}
                    {formatClock(latestRun.startedAt)}
                  </p>
                  <RunStatusPill status={latestRun.status} progress={latestRun.progress} />
                  <button type="button" className="tf-button" onClick={onRefreshRun}>
                    刷新运行详情
                  </button>
                </section>
              )}
            </div>

            <aside className="tf-run-side">
              <RouteSketch
                origin={selected.lane.origin}
                destination={selected.lane.destination}
              />
              <PresetSettings
                presets={selected.presets}
                busy={presetBusy}
                error={presetError}
                compact
                onChange={onTogglePresets}
              />
              <RunHistory history={history} activeId={undefined} onSelect={onSelectRun} />
              {dirty ? (
                <p className="tf-run__dirty">
                  当前草稿有未保存修改；运行不会包含这些修改。
                </p>
              ) : null}
            </aside>
          </div>
        )}
      </article>
    </main>
  )
}
