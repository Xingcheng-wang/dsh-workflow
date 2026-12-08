/** Identifiers accepted by the internal tracking system. */
export interface TrackingQuery {
  readonly bookingNo?: string
  readonly blNo?: string
  readonly containerNo?: string
  readonly vesselName?: string
  readonly voyageNo?: string
  readonly imo?: string
  readonly mmsi?: string
}

export const TRACKING_QUERY_FIELDS = [
  'bookingNo',
  'blNo',
  'containerNo',
  'vesselName',
  'voyageNo',
  'imo',
  'mmsi',
] as const

export const TRACKING_QUERY_LABELS: Readonly<Record<keyof TrackingQuery, string>> = {
  bookingNo: '订舱号',
  blNo: '提单号',
  containerNo: '箱号',
  vesselName: '船名',
  voyageNo: '航次',
  imo: 'IMO',
  mmsi: 'MMSI',
}

export interface TrackPoint {
  readonly lon: number
  readonly lat: number
  readonly at: string
  readonly speed?: number
  readonly course?: number
  readonly status?: string
}

export interface PortCall {
  readonly portCode?: string
  readonly portName: string
  readonly terminal?: string
  readonly eta?: string
  readonly etd?: string
  readonly ata?: string
  readonly atd?: string
  readonly status?: string
}

export interface TrackingVessel {
  readonly name?: string
  readonly voyage?: string
  readonly imo?: string
  readonly mmsi?: string
}

/** One exact answer from the internal system; never synthesized by the workbench. */
export interface TrackingSnapshot {
  readonly source: string
  readonly sourceUrl?: string
  readonly fetchedAt: string
  readonly query: TrackingQuery
  readonly vessel?: TrackingVessel
  readonly route: readonly TrackPoint[]
  readonly current?: TrackPoint
  readonly ports: readonly PortCall[]
  readonly status?: string
  readonly rawSnapshotId?: string
}

export type TrackingQueryResponse = {
  readonly status: 'ok'
  readonly snapshot: TrackingSnapshot
} | {
  readonly status: 'not-configured' | 'unavailable'
  readonly message: string
}

export type TrackingValidation<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly errors: readonly string[] }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Validate the sparse query object accepted by POST /tracking/query. */
export function normalizeTrackingQuery(value: unknown): TrackingValidation<TrackingQuery> {
  if (!isRecord(value)) return { ok: false, errors: ['tracking query must be an object'] }
  const errors: string[] = []
  const keys = new Set<string>(TRACKING_QUERY_FIELDS)
  for (const key of Object.keys(value)) {
    if (!keys.has(key)) errors.push(`unknown tracking field: ${key}`)
  }
  const query: Record<string, string> = {}
  for (const key of TRACKING_QUERY_FIELDS) {
    const item = value[key]
    if (item === undefined) continue
    if (typeof item !== 'string') {
      errors.push(`${key} must be a string`)
      continue
    }
    const text = item.trim()
    if (text.length === 0) continue
    if (text.length > 128) {
      errors.push(`${key} is too long`)
      continue
    }
    query[key] = text
  }
  if (errors.length > 0) return { ok: false, errors }
  if (Object.keys(query).length === 0) {
    return { ok: false, errors: ['至少填写一个查询条件'] }
  }
  return { ok: true, value: query as TrackingQuery }
}
