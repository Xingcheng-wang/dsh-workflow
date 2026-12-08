import type { ProcessEditor } from '../editor/useProcessEditor'

function laneText(origin: string, destination: string, commodity: string): string {
  const route = [origin, destination].filter(value => value.trim() !== '').join(' → ')
  const goods = commodity.trim()
  if (route === '' && goods === '') return '未设置'
  if (goods === '') return route
  return `${route || '未设置航线'} · ${goods}`
}

export function ProcessFields({ editor }: { editor: ProcessEditor }) {
  const { meta, editable } = editor

  if (!editable) {
    return (
      <section className="tf-process-fields tf-process-fields--readonly" aria-label="流程信息">
        <div>
          <span>名称</span>
          <strong>{meta.name}</strong>
        </div>
        <div>
          <span>描述</span>
          <strong>{meta.description || '暂无描述'}</strong>
        </div>
        <div>
          <span>航线</span>
          <strong>{laneText(meta.lane.origin, meta.lane.destination, meta.lane.commodity)}</strong>
        </div>
      </section>
    )
  }

  return (
    <section className="tf-process-fields" aria-label="流程信息">
      <label className="tf-field">
        <span>流程名称</span>
        <input
          value={meta.name}
          onChange={event => editor.setMeta({ name: event.target.value })}
          maxLength={200}
          placeholder="例如：韩国海运整柜出口"
        />
      </label>

      <label className="tf-field">
        <span>描述</span>
        <textarea
          value={meta.description}
          onChange={event => editor.setMeta({ description: event.target.value })}
          maxLength={2000}
          rows={3}
          placeholder="起运港、目的港、货物类型、现有做法……"
        />
      </label>

      <div className="tf-lane-grid">
        <label className="tf-field">
          <span>起运地</span>
          <input
            value={meta.lane.origin}
            onChange={event => editor.setMeta({
              lane: { ...meta.lane, origin: event.target.value },
            })}
            maxLength={120}
            placeholder="深圳"
          />
        </label>
        <label className="tf-field">
          <span>目的地</span>
          <input
            value={meta.lane.destination}
            onChange={event => editor.setMeta({
              lane: { ...meta.lane, destination: event.target.value },
            })}
            maxLength={120}
            placeholder="釜山"
          />
        </label>
        <label className="tf-field">
          <span>货物</span>
          <input
            value={meta.lane.commodity}
            onChange={event => editor.setMeta({
              lane: { ...meta.lane, commodity: event.target.value },
            })}
            maxLength={120}
            placeholder="家具"
          />
        </label>
      </div>
    </section>
  )
}
