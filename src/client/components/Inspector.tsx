import { useState } from 'react'
import {
  effectivePresetMap,
  PRESET_META,
  presetRecordSchema,
  type PresetMeta,
} from '../../shared/presets'
import type {
  CapabilityBinding,
  ProcessPresetMap,
  ProcessRecord,
  ProcessStatus,
  RunSummary,
  RunView,
} from '../../shared/types'
import { describeError } from '../data/errors'
import type { LoadState } from '../data/useWorkbench'
import type { ProcessEditor } from '../editor/useProcessEditor'
import { CapabilityPanel } from './CapabilityPanel'
import { NodeInspector } from './NodeInspector'
import { PresetSettings } from './PresetSettings'
import { ProcessFields } from './ProcessFields'
import { RouteSketch } from './RouteSketch'
import { RunRecordsPanel } from './RunRecordsPanel'
import { RunStatusPill } from './RunStatusPill'
import { StatusStamp } from './StatusPill'
import { TrackingPanel } from './TrackingPanel'

interface InspectorProps {
  state: LoadState
  process: ProcessRecord | undefined
  editor: ProcessEditor
  run?: RunView
  latestRun?: RunSummary
  presetBusy?: boolean
  presetError?: string
  onTogglePresets: (next: ProcessPresetMap) => void
  onSetBinding: (stepId: string, binding: CapabilityBinding | null) => Promise<void>
  onOpenPlugins: (packageName?: string) => void
  onExport: () => void
  onOpenRun: () => void
  onStartRun: () => void
}

type Tab = 'overview' | 'requirement' | 'presets' | 'records' | 'tracking'

const TABS: ReadonlyArray<{ id: Tab; label: string }> = [
  { id: 'overview', label: '概览' },
  { id: 'requirement', label: '需求与能力' },
  { id: 'presets', label: '信息收集' },
  { id: 'records', label: '记录' },
  { id: 'tracking', label: '物流追踪' },
]

const STATUS_LABEL: Record<ProcessStatus, string> = {
  draft: '草稿',
  published: '已发布',
  archived: '已归档',
}

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function formatDate(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : dateFormatter.format(date)
}

function CoveragePanel({
  editor,
  process,
  run,
  onOpenRecords,
}: {
  editor: ProcessEditor
  process: ProcessRecord
  run?: RunView
  onOpenRecords: () => void
}) {
  const rows = PRESET_META.map((meta: PresetMeta) => {
    const steps = editor.nodes.filter(node =>
      effectivePresetMap(process.presets, node.data.presets)[meta.id]).length
    const records = run?.records.filter(
      record => record.schemaId === presetRecordSchema(meta.id),
    ).length ?? 0
    return { meta, steps, records }
  })
  return (
    <div className="tf-preset-coverage">
      <div className="tf-preset-coverage__head">
        <span>步骤覆盖</span>
        {run === undefined ? null : (
          <button type="button" className="tf-inspector__export" onClick={onOpenRecords}>
            查看运行记录
          </button>
        )}
      </div>
      <ul>
        {rows.map(row => (
          <li key={row.meta.id}>
            <span>{row.meta.short}</span>
            <small>{row.steps} 步启用</small>
            {run === undefined ? null : <small>{row.records} 条记录</small>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function EdgeInspector({ editor }: { editor: ProcessEditor }) {
  const edge = editor.selectedEdge
  if (edge === undefined) return null
  const from = editor.nodes.find(node => node.id === edge.from)?.data.title ?? edge.from
  const to = editor.nodes.find(node => node.id === edge.to)?.data.title ?? edge.to

  return (
    <div className="tf-selection">
      <button type="button" className="tf-inspector__back" onClick={editor.clearSelection}>
        ← 返回流程
      </button>
      <div className="tf-selection__title">
        <div>
          <div className="tf-selection__eyebrow">连线</div>
          <h2>{from} → {to}</h2>
        </div>
      </div>
      <p className="tf-inspector__desc">这条连线表示两个步骤之间的执行顺序。</p>
      <button
        type="button"
        className="tf-button tf-button--danger tf-selection__delete"
        onClick={editor.deleteSelection}
        disabled={!editor.editable}
      >
        删除这条连线
      </button>
    </div>
  )
}

export function Inspector({
  state,
  process,
  editor,
  run,
  latestRun,
  presetBusy = false,
  presetError,
  onTogglePresets,
  onSetBinding,
  onOpenPlugins,
  onExport,
  onOpenRun,
  onStartRun,
}: InspectorProps) {
  const [tab, setTab] = useState<Tab>('overview')

  if (state.status === 'loading') {
    return (
      <aside className="tf-inspector" aria-label="检查器" aria-busy="true">
        <div className="tf-inspector__body">
          <span className="tf-skeleton tf-inspector__skeleton" />
          <span className="tf-skeleton tf-inspector__skeleton" />
          <span className="tf-skeleton tf-inspector__skeleton" />
        </div>
      </aside>
    )
  }

  if (state.status === 'error') {
    return (
      <aside className="tf-inspector" aria-label="检查器">
        <div className="tf-state tf-state--small" role="alert">
          <h2>检查器不可用</h2>
          <p>{describeError(state.code)}</p>
        </div>
      </aside>
    )
  }

  if (!process) {
    return (
      <aside className="tf-inspector" aria-label="检查器">
        <div className="tf-state tf-state--small">
          <h2>检查器</h2>
          <p>选择一个流程后，这里会显示概览、需求、信息收集和记录。</p>
        </div>
      </aside>
    )
  }

  const selectedNode = editor.selectedNode
  const selectedEdge = editor.selectedEdge

  if (selectedNode !== undefined) {
    return (
      <aside className="tf-inspector" aria-label="检查器">
        <div className="tf-inspector__body">
          <NodeInspector
            node={selectedNode}
            editor={editor}
            processPresets={process.presets}
            binding={process.bindings[selectedNode.id]}
            runStep={run?.steps.find(step => step.stepId === selectedNode.id)}
          />
        </div>
      </aside>
    )
  }

  if (selectedEdge !== undefined) {
    return (
      <aside className="tf-inspector" aria-label="检查器">
        <div className="tf-inspector__body">
          <EdgeInspector editor={editor} />
        </div>
      </aside>
    )
  }

  return (
    <aside className="tf-inspector" aria-label="检查器" data-tour="inspector">
      <div className="tf-inspector__tabs" role="tablist" aria-label="检查器页签">
        {TABS.map(item => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tf-tab-${item.id}`}
            data-tour={`tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`tf-panel-${item.id}`}
            className="tf-inspector__tab"
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        className="tf-inspector__body"
        role="tabpanel"
        id={`tf-panel-${tab}`}
        aria-labelledby={`tf-tab-${tab}`}
      >
        {tab === 'overview' ? (
          <>
            <div className="tf-inspector__section-head">
              <span>流程信息</span>
              <div className="tf-inspector__section-actions">
                <button
                  type="button"
                  className="tf-inspector__export"
                  onClick={onExport}
                >
                  导出 JSON
                </button>
                <StatusStamp status={process.status} />
              </div>
            </div>

            <ProcessFields editor={editor} />

            <RouteSketch
              origin={editor.meta.lane.origin}
              destination={editor.meta.lane.destination}
            />

            {run === undefined && latestRun === undefined ? null : (
              <div className="tf-overview-run">
                <div>
                  <span>最近运行</span>
                  <RunStatusPill
                    status={run?.status ?? latestRun!.status}
                    progress={latestRun?.progress}
                  />
                </div>
                <button type="button" className="tf-inspector__export" onClick={onOpenRun}>
                  查看运行
                </button>
              </div>
            )}

            <dl className="tf-meta">
              <div>
                <dt>状态</dt>
                <dd>{STATUS_LABEL[process.status]}</dd>
              </div>
              <div>
                <dt>版本</dt>
                <dd className="tf-num">v{editor.meta.version}</dd>
              </div>
              <div>
                <dt>已发布</dt>
                <dd className="tf-num">
                  {editor.meta.publishedVersion === null
                    ? '—'
                    : `v${editor.meta.publishedVersion}`}
                </dd>
              </div>
              <div>
                <dt>修订</dt>
                <dd className="tf-num">r{editor.meta.baseRevision}</dd>
              </div>
              <div>
                <dt>创建</dt>
                <dd className="tf-num">{formatDate(process.createdAt)}</dd>
              </div>
              <div>
                <dt>更新</dt>
                <dd className="tf-num">{formatDate(process.updatedAt)}</dd>
              </div>
              <div className="tf-meta__wide">
                <dt>流程 ID</dt>
                <dd className="tf-meta__id">{process.id}</dd>
              </div>
            </dl>

            <p className="tf-inspector__footnote">
              导出当前草稿；导入只接受本站导出的文件。
            </p>
          </>
        ) : tab === 'presets' ? (
          <>
            <PresetSettings
              presets={process.presets}
              busy={presetBusy}
              error={presetError}
              onChange={onTogglePresets}
            />
            <CoveragePanel
              editor={editor}
              process={process}
              run={run}
              onOpenRecords={() => setTab('records')}
            />
          </>
        ) : tab === 'records' ? (
          <RunRecordsPanel
            run={run}
            latestRun={latestRun}
            hasPublished={process.published !== null}
            dirty={editor.dirty}
            onOpenRun={onOpenRun}
            onStart={onStartRun}
          />
        ) : tab === 'tracking' ? (
          <TrackingPanel />
        ) : (
          <CapabilityPanel
            process={process}
            editor={editor}
            onSetBinding={onSetBinding}
            onOpenPlugins={onOpenPlugins}
          />
        )}
      </div>
    </aside>
  )
}
