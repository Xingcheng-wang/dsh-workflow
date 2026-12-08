import {
  effectivePresetMap,
  PRESET_META,
} from '../../shared/presets'
import type { ProcessPresetMap } from '../../shared/types'

interface StepPresetOverridesProps {
  processPresets: ProcessPresetMap
  overrides: Readonly<Record<string, boolean>>
  editable: boolean
  onChange: (next: Record<string, boolean>) => void
}

type Mode = 'inherit' | 'on' | 'off'

export function StepPresetOverrides({
  processPresets,
  overrides,
  editable,
  onChange,
}: StepPresetOverridesProps) {
  const effective = effectivePresetMap(processPresets, overrides)

  const update = (id: keyof ProcessPresetMap, mode: Mode): void => {
    const next = { ...overrides }
    if (mode === 'inherit') delete next[id]
    else next[id] = mode === 'on'
    onChange(next)
  }

  return (
    <section className="tf-step-presets">
      <div className="tf-step-presets__head">
        <span>本步骤信息收集</span>
        <small>{editable ? '覆盖流程默认项' : '只读'}</small>
      </div>
      {PRESET_META.map(meta => {
        const value: Mode = typeof overrides[meta.id] === 'boolean'
          ? overrides[meta.id] ? 'on' : 'off'
          : 'inherit'
        return (
          <label key={meta.id} className="tf-step-preset">
            <span className="tf-step-preset__name">{meta.short}</span>
            <select
              value={value}
              disabled={!editable}
              aria-label={`${meta.name}步骤开关`}
              onChange={event => update(meta.id, event.target.value as Mode)}
            >
              <option value="inherit">
                跟随流程（{processPresets[meta.id] ? '开' : '关'}）
              </option>
              <option value="on">开启</option>
              <option value="off">关闭</option>
            </select>
            <small data-on={effective[meta.id] ? 'true' : undefined}>
              生效：{effective[meta.id] ? '开' : '关'}
            </small>
          </label>
        )
      })}
    </section>
  )
}
