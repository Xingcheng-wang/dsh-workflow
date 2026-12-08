import { useEffect, useState } from 'react'
import {
  emptyPresetMap,
  enabledPresetIds,
  presetIdFromSchema,
  presetMeta,
} from '../../shared/presets'
import { isActiveRunStatus } from '../../shared/run'
import type {
  PresetId,
  RecordFile,
  RunView,
  StepRun,
} from '../../shared/types'
import { PresetForm } from './PresetForms'
import { PresetRecordView } from './PresetRecordView'

interface RunPresetPanelProps {
  run: RunView
  step: StepRun
  busy: boolean
  onAddRecord: (
    stepId: string,
    presetId: PresetId,
    payload: Record<string, unknown>,
    files?: readonly RecordFile[],
  ) => Promise<boolean>
}

const clockFormatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
})

function formatClock(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : clockFormatter.format(date)
}

export function RunPresetPanel({
  run,
  step,
  busy,
  onAddRecord,
}: RunPresetPanelProps) {
  const [open, setOpen] = useState<PresetId>()
  const plan = run.presetPlan.steps[step.stepId] ?? emptyPresetMap()
  const enabled = enabledPresetIds(plan)
  const active = isActiveRunStatus(run.status)
  useEffect(() => {
    if (!active) setOpen(undefined)
  }, [active])
  const records = run.records.filter(record => {
    const presetId = presetIdFromSchema(record.schemaId)
    return presetId !== undefined && plan[presetId]
  })

  return (
    <section className="tf-run-presets">
      <div className="tf-run-presets__head">
        <span>信息收集 · 本步骤</span>
        <span className="tf-num">{enabled.length} 项</span>
      </div>

      {enabled.length === 0 ? (
        <p className="tf-run-presets__empty">
          本步骤没有启用信息收集项。可以在专业视图的“信息收集”或步骤检查器中开启。
        </p>
      ) : (
        <div className="tf-run-presets__rows">
          {enabled.map(presetId => {
            const meta = presetMeta(presetId)
            const count = records.filter(
              record => presetIdFromSchema(record.schemaId) === presetId,
            ).length
            return (
              <div key={presetId} className="tf-run-preset">
                <div className="tf-run-preset__row">
                  <div>
                    <strong>{meta.name}</strong>
                    <small>{count === 0 ? '还没有记录' : `${count} 条记录`}</small>
                  </div>
                  {active ? (
                    <button
                      type="button"
                      className="tf-button tf-button--small"
                      onClick={() => setOpen(current => current === presetId ? undefined : presetId)}
                      disabled={busy}
                    >
                      {open === presetId ? '收起' : '添加记录'}
                    </button>
                  ) : null}
                </div>
                {open === presetId ? (
                  <PresetForm
                    key={`${step.stepId}-${presetId}`}
                    presetId={presetId}
                    busy={busy}
                    onCancel={() => setOpen(undefined)}
                    onSubmit={async (payload, files) => {
                      const ok = await onAddRecord(step.stepId, presetId, payload, files)
                      if (ok) setOpen(undefined)
                      return ok
                    }}
                  />
                ) : null}
              </div>
            )
          })}
        </div>
      )}

      {records.length > 0 ? (
        <div className="tf-run-presets__records">
          {records.map(record => {
            const presetId = presetIdFromSchema(record.schemaId)
            if (presetId === undefined) return null
            const recordStep = run.steps.find(item => item.stepId === record.stepId)
            return (
              <details key={record.id} className="tf-run-preset-record">
                <summary>
                  <span>{presetMeta(presetId).short}</span>
                  <small>{recordStep?.title ?? record.stepId}</small>
                  <small>{formatClock(record.createdAt)}</small>
                  {record.files.length > 0 ? <small>{record.files.length} 个附件</small> : null}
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
      ) : null}
    </section>
  )
}
