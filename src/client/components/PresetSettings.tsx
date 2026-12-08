import {
  PRESET_META,
  type PresetMeta,
} from '../../shared/presets'
import type { ProcessPresetMap } from '../../shared/types'

interface PresetSettingsProps {
  presets: ProcessPresetMap
  busy?: boolean
  compact?: boolean
  error?: string
  onChange: (next: ProcessPresetMap) => void
}

function PresetRow({
  meta,
  enabled,
  busy,
  compact,
  onToggle,
}: {
  meta: PresetMeta
  enabled: boolean
  busy: boolean
  compact: boolean
  onToggle: () => void
}) {
  return (
    <div className={`tf-preset-setting${compact ? ' tf-preset-setting--compact' : ''}`}>
      <div className="tf-preset-setting__copy">
        <div className="tf-preset-setting__name">{meta.name}</div>
        {compact ? null : (
          <div className="tf-preset-setting__desc">{meta.description}</div>
        )}
      </div>
      <button
        type="button"
        className="tf-switch"
        role="switch"
        aria-checked={enabled}
        aria-label={meta.name}
        data-on={enabled ? 'true' : undefined}
        disabled={busy}
        onClick={onToggle}
      >
        <span aria-hidden="true" />
      </button>
    </div>
  )
}

export function PresetSettings({
  presets,
  busy = false,
  compact = false,
  error,
  onChange,
}: PresetSettingsProps) {
  return (
    <section
      className={`tf-preset-settings${compact ? ' tf-preset-settings--compact' : ''}`}
      aria-busy={busy}
    >
      {compact ? (
        <div className="tf-preset-settings__head">
          <span>流程默认收集项</span>
          {busy ? <small>保存中…</small> : null}
        </div>
      ) : (
        <div className="tf-preset-settings__head">
          <div>
            <h3>信息收集</h3>
            <p>按流程选择要收集的信息。步骤可以单独覆盖。</p>
          </div>
          {busy ? <span className="tf-preset-settings__pending">保存中…</span> : null}
        </div>
      )}

      <div className="tf-preset-settings__list">
        {PRESET_META.map(meta => (
          <PresetRow
            key={meta.id}
            meta={meta}
            enabled={presets[meta.id]}
            busy={busy}
            compact={compact}
            onToggle={() => onChange({ ...presets, [meta.id]: !presets[meta.id] })}
          />
        ))}
      </div>

      {compact ? null : (
        <p className="tf-preset-settings__note">
          流程级开关作用于所有步骤；修改只影响下一次运行，已开始的运行使用启动时的收集项。
        </p>
      )}
      {error === undefined ? null : (
        <p className="tf-preset-settings__error" role="alert">{error}</p>
      )}
    </section>
  )
}
