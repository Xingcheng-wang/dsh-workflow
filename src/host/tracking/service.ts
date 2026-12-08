import type { TrackingQuery, TrackingSnapshot } from '../../shared/tracking.js'

export type TrackingErrorCode = 'not-configured' | 'unavailable' | 'invalid-response'

export class TrackingError extends Error {
  constructor(
    readonly code: TrackingErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'TrackingError'
  }
}

/**
 * One source of actual shipment data. Implementations must return only what the
 * source returned; missing positions, routes, or statuses stay absent.
 */
export interface TrackingProvider {
  readonly id: string
  readonly configured: boolean
  query(query: TrackingQuery, signal: AbortSignal): Promise<TrackingSnapshot>
}

/** The default until the internal system URL, auth, and response shape exist. */
export class UnconfiguredTrackingProvider implements TrackingProvider {
  readonly id = 'unconfigured'
  readonly configured = false

  async query(): Promise<TrackingSnapshot> {
    throw new TrackingError(
      'not-configured',
      '内部物流系统尚未接入；未配置前不会显示或推测船位、轨迹和状态。',
    )
  }
}

export class TrackingService {
  constructor(private readonly provider: TrackingProvider) {}

  get providerId(): string {
    return this.provider.id
  }

  get configured(): boolean {
    return this.provider.configured
  }

  async query(query: TrackingQuery, signal: AbortSignal): Promise<TrackingSnapshot> {
    return await this.provider.query(query, signal)
  }
}
