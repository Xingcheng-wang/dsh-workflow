import { CAPABILITY_SOURCE_META } from '../../shared/discovery'
import type {
  CapabilityBinding,
  ProcessPresetMap,
  StepNode,
  StepRun,
} from '../../shared/types'
import type { ProcessEditor } from '../editor/useProcessEditor'
import { STEP_KINDS, stepKindLabel } from '../step-kinds'
import { StepStatusBadge } from './RunStatusPill'
import { StepPresetOverrides } from './StepPresetOverrides'

function pretty(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2) ?? ''
  } catch {
    return ''
  }
}

export function NodeInspector({
  node,
  editor,
  processPresets,
  binding,
  runStep,
}: {
  node: StepNode
  editor: ProcessEditor
  processPresets: ProcessPresetMap
  binding?: CapabilityBinding
  runStep?: StepRun
}) {
  const editable = editor.editable
  const kindLabel = stepKindLabel(node.kind)

  return (
    <div className="tf-selection">
      <button type="button" className="tf-inspector__back" onClick={editor.clearSelection}>
        ← 返回流程
      </button>

      <div className="tf-selection__title">
        <div>
          <div className="tf-selection__eyebrow">步骤</div>
          <h2>{node.title.trim() || '未命名步骤'}</h2>
        </div>
        <span className={`tf-selection__kind tf-selection__kind--${node.kind}`}>
          {kindLabel}
        </span>
      </div>

      <div className="tf-kind-picker" role="group" aria-label="步骤类型">
        {STEP_KINDS.map(item => (
          <button
            key={item.kind}
            type="button"
            data-kind={item.kind}
            aria-pressed={node.kind === item.kind}
            disabled={!editable}
            onClick={() => editor.updateNode(node.id, { kind: item.kind })}
          >
            <i aria-hidden="true" />
            {item.label}
          </button>
        ))}
      </div>

      <label className="tf-field">
        <span>标题</span>
        <input
          value={node.title}
          onChange={event => editor.updateNode(node.id, { title: event.target.value })}
          maxLength={200}
          disabled={!editable}
          placeholder="例如：询价与比价"
        />
      </label>

      <label className="tf-field">
        <span>说明</span>
        <textarea
          value={node.description}
          onChange={event => editor.updateNode(node.id, { description: event.target.value })}
          maxLength={2000}
          rows={3}
          disabled={!editable}
          placeholder="这一步做什么，交付物是什么"
        />
      </label>

      <label className="tf-field">
        <span>需求</span>
        <textarea
          value={node.requirement}
          onChange={event => editor.updateNode(node.id, { requirement: event.target.value })}
          maxLength={4000}
          rows={4}
          disabled={!editable}
          placeholder="交给 Agent 或工具执行的指令"
        />
      </label>

      <StepPresetOverrides
        processPresets={processPresets}
        overrides={node.presets}
        editable={editable}
        onChange={presets => editor.updateNode(node.id, { presets })}
      />

      <div className="tf-selection__binding">
        <span>能力绑定</span>
        {binding === undefined ? (
          <strong>尚未绑定</strong>
        ) : (
          <>
            <strong>{binding.name}</strong>
            <small>
              {CAPABILITY_SOURCE_META[binding.source].label} · {binding.resolved ? '已解析' : '未解析'}
            </small>
            <p>{binding.reason}</p>
          </>
        )}
        <small className="tf-selection__binding-hint">
          {binding === undefined
            ? '在“需求与能力”中解析并绑定'
            : '在“需求与能力”中可解绑或换绑'}
        </small>
      </div>

      {runStep === undefined ? null : (
        <section className="tf-node-run">
          <div className="tf-node-run__head">
            <span>本次运行</span>
            <StepStatusBadge
              status={runStep.status}
              progress={runStep.progress?.percent}
            />
          </div>
          {runStep.logs.length > 0 ? (
            <ol className="tf-node-run__logs">
              {runStep.logs.slice(-5).map((entry, index) => (
                <li key={`${entry.at}-${index}`} data-level={entry.level}>
                  {entry.text}
                </li>
              ))}
            </ol>
          ) : (
            <p className="tf-node-run__empty">还没有执行日志。</p>
          )}
          {runStep.output !== undefined ? (
            <details className="tf-node-run__output">
              <summary>步骤输出</summary>
              <pre>{pretty(runStep.output)}</pre>
            </details>
          ) : null}
          {runStep.error !== undefined ? (
            <p className="tf-records__error">{runStep.error.message}</p>
          ) : null}
        </section>
      )}

      <button
        type="button"
        className="tf-button tf-button--danger tf-selection__delete"
        onClick={editor.deleteSelection}
        disabled={!editable}
      >
        删除这个步骤
      </button>
    </div>
  )
}
