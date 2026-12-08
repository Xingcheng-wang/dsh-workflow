import { useEffect, useState } from 'react'
import {
  TRACKING_QUERY_FIELDS,
  TRACKING_QUERY_LABELS,
  type TrackingQuery,
  type TrackingSnapshot,
} from '../../shared/tracking'
import {
  ApiError,
  queryTracking,
  readTrackingStatus,
  type TrackingStatus,
} from '../data/api'
import { describeFailure } from '../data/errors'

type FieldState = Record<(typeof TRACKING_QUERY_FIELDS)[number], string>

const EMPTY_FIELDS: FieldState = {
  bookingNo: '',
  blNo: '',
  containerNo: '',
  vesselName: '',
  voyageNo: '',
  imo: '',
  mmsi: '',
}

function clock(iso: string | undefined): string {
  if (iso === undefined) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('zh-CN')
}

function SnapshotView({ snapshot }: { snapshot: TrackingSnapshot }) {
  const current = snapshot.current
  return (
    <section className="tf-tracking__result">
      <div className="tf-tracking__result-head">
        <span>内部系统结果</span>
        <small>{snapshot.source}</small>
      </div>
      <dl className="tf-tracking__facts">
        <div><dt>抓取时间</dt><dd>{clock(snapshot.fetchedAt)}</dd></div>
        <div><dt>状态</dt><dd>{snapshot.status ?? '系统未返回状态'}</dd></div>
        <div><dt>船名</dt><dd>{snapshot.vessel?.name ?? '系统未返回'}</dd></div>
        <div><dt>航次</dt><dd>{snapshot.vessel?.voyage ?? '系统未返回'}</dd></div>
        <div><dt>IMO</dt><dd>{snapshot.vessel?.imo ?? '系统未返回'}</dd></div>
        <div><dt>轨迹点</dt><dd className="tf-num">{snapshot.route.length}</dd></div>
      </dl>

      {current === undefined ? (
        <p className="tf-tracking__missing">内部系统未返回当前位置。</p>
      ) : (
        <p className="tf-tracking__position">
          当前位置 {current.lat.toFixed(4)}, {current.lon.toFixed(4)}
          {' · '}{clock(current.at)}
        </p>
      )}

      {snapshot.route.length === 0 ? (
        <p className="tf-tracking__missing">内部系统未返回历史轨迹，因此不绘制航线。</p>
      ) : null}

      {snapshot.ports.length === 0 ? null : (
        <details className="tf-tracking__ports">
          <summary>港口节点 {snapshot.ports.length}</summary>
          <ul>
            {snapshot.ports.map((port, index) => (
              <li key={`${port.portName}-${index}`}>
                <span>{port.portName}</span>
                <small>{port.status ?? '系统未返回状态'}</small>
                <em>
                  ETA {clock(port.eta)} · ETD {clock(port.etd)}
                </em>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}

export function TrackingPanel() {
  const [fields, setFields] = useState<FieldState>(EMPTY_FIELDS)
  const [status, setStatus] = useState<TrackingStatus>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const [snapshot, setSnapshot] = useState<TrackingSnapshot>()

  useEffect(() => {
    const controller = new AbortController()
    void readTrackingStatus(controller.signal)
      .then(next => { if (!controller.signal.aborted) setStatus(next) })
      .catch(() => { if (!controller.signal.aborted) setStatus({ provider: 'unconfigured', configured: false }) })
    return () => controller.abort()
  }, [])

  const update = (key: keyof FieldState, value: string): void => {
    setFields(current => ({ ...current, [key]: value }))
  }

  const submit = async (): Promise<void> => {
    if (busy) return
    const query: Record<string, string> = {}
    for (const key of TRACKING_QUERY_FIELDS) {
      const value = fields[key].trim()
      if (value !== '') query[key] = value
    }
    if (Object.keys(query).length === 0) {
      setError('至少填写一个查询条件。')
      return
    }
    setBusy(true)
    setError(undefined)
    setSnapshot(undefined)
    try {
      const response = await queryTracking(query as TrackingQuery)
      if (response.status === 'ok') setSnapshot(response.snapshot)
      else setError(response.message)
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'tracking-not-configured') {
        setStatus({ provider: 'unconfigured', configured: false })
      }
      setError(describeFailure(cause))
    } finally {
      setBusy(false)
    }
  }

  const configured = status?.configured === true

  return (
    <div className="tf-tracking">
      <div className="tf-tracking__head">
        <div>
          <div className="tf-tracking__eyebrow">物流追踪</div>
          <h3>内部系统实际数据</h3>
        </div>
        <span className={`tf-tracking__badge${configured ? ' is-on' : ''}`}>
          {status === undefined ? '检查中' : configured ? '已接入' : '未接入'}
        </span>
      </div>

      <p className="tf-tracking__intro">
        这里只显示内部物流系统返回的船位、轨迹和状态。系统没有返回的内容会保持缺失，
        不会用计划航线或时间推算代替。
      </p>

      {configured ? null : (
        <div className="tf-tracking__notice" role="status">
          内部物流系统尚未接入。等待系统地址、登录方式和查询结果样本后再启用实际船位。
        </div>
      )}

      <div className="tf-tracking__form">
        {TRACKING_QUERY_FIELDS.map(key => (
          <label key={key} className="tf-tracking__field">
            <span>{TRACKING_QUERY_LABELS[key]}</span>
            <input
              value={fields[key]}
              onChange={event => update(key, event.target.value)}
              maxLength={128}
              disabled={!configured || busy}
              placeholder={key === 'imo' ? 'IMO 编号' : undefined}
            />
          </label>
        ))}
      </div>

      <div className="tf-tracking__actions">
        <button
          type="button"
          className="tf-button tf-button--primary"
          onClick={() => void submit()}
          disabled={!configured || busy}
          title={configured ? undefined : '先配置内部系统 Provider'}
        >
          {busy ? '查询中…' : '查询内部系统'}
        </button>
        <small>{configured ? '只读取，不修改内部系统' : '等待接入'}</small>
      </div>

      {error === undefined ? null : <p className="tf-tracking__error">{error}</p>}
      {snapshot === undefined ? null : <SnapshotView snapshot={snapshot} />}

      {snapshot === undefined && configured ? (
        <p className="tf-tracking__empty">填写一个条件后查询；未查询到数据时不会显示轨迹。</p>
      ) : null}

      <details className="tf-tracking__contract">
        <summary>接入需要系统返回什么</summary>
        <p>
          Provider 需要把内部系统的查询结果归一化为：船名、航次、IMO/MMSI、当前船位、
          历史轨迹点、港口节点、状态和抓取时间。任何缺失字段都保持缺失。
        </p>
      </details>
    </div>
  )
}
