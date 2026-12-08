import { TRADE_PORTS, type PortPoint } from './ports.js'
import { SEA_ROUTES } from './sea-routes.js'

export { TRADE_PORTS }
export type { PortPoint }

const SHANGHAI = TRADE_PORTS.find(port => port.id === 'shanghai')!
const BUSAN = TRADE_PORTS.find(port => port.id === 'busan')!

export interface TradeRoute {
  readonly origin: PortPoint
  readonly destination: PortPoint
  readonly originMatched: boolean
  readonly destinationMatched: boolean
  readonly coordinates: readonly (readonly [number, number])[]
  readonly distanceKm?: number
  readonly source: 'searoute' | 'schematic'
}

export function resolvePort(value: string | undefined): PortPoint | undefined {
  const text = value?.trim().toLowerCase().replace(/\s+/g, '') ?? ''
  if (text.length < 2) return undefined
  for (const port of TRADE_PORTS) {
    if (port.aliases.some(alias => text === alias.toLowerCase().replace(/\s+/g, ''))) return port
  }
  for (const port of TRADE_PORTS) {
    if (port.aliases.some(alias => {
      const normalized = alias.toLowerCase().replace(/\s+/g, '')
      return text.includes(normalized) || normalized.includes(text)
    })) return port
  }
  return undefined
}

/** Fallback only: a seaward quadratic curve when no precomputed route exists. */
export function buildRouteCoordinates(
  origin: PortPoint,
  destination: PortPoint,
  steps = 64,
): Array<readonly [number, number]> {
  const mx = (origin.lon + destination.lon) / 2
  const my = (origin.lat + destination.lat) / 2
  const dx = destination.lon - origin.lon
  const dy = destination.lat - origin.lat
  const distance = Math.hypot(dx, dy)
  const offset = Math.min(2.5, Math.max(0.8, distance * 0.1))
  const controlLon = mx + offset
  const controlLat = my - offset * 0.8
  const points: Array<readonly [number, number]> = []
  for (let index = 0; index <= steps; index += 1) {
    const t = index / steps
    const one = 1 - t
    const lon = one * one * origin.lon + 2 * one * t * controlLon + t * t * destination.lon
    const lat = one * one * origin.lat + 2 * one * t * controlLat + t * t * destination.lat
    points.push([lon, lat])
  }
  return points
}

export function resolveRoute(origin: string | undefined, destination: string | undefined): TradeRoute {
  const from = resolvePort(origin)
  const to = resolvePort(destination)
  const resolvedOrigin = from ?? SHANGHAI
  const resolvedDestination = to ?? BUSAN
  const prepared = SEA_ROUTES[`${resolvedOrigin.id}:${resolvedDestination.id}`]
  return {
    origin: resolvedOrigin,
    destination: resolvedDestination,
    originMatched: from !== undefined,
    destinationMatched: to !== undefined,
    coordinates: prepared?.coordinates ?? buildRouteCoordinates(resolvedOrigin, resolvedDestination),
    ...(prepared === undefined ? {} : { distanceKm: prepared.distanceKm }),
    source: prepared === undefined ? 'schematic' : 'searoute',
  }
}

export function routeBounds(route: TradeRoute): [[number, number], [number, number]] {
  const lons = route.coordinates.map(point => point[0])
  const lats = route.coordinates.map(point => point[1])
  const pad = 1.2
  return [
    [Math.min(...lons) - pad, Math.min(...lats) - pad],
    [Math.max(...lons) + pad, Math.max(...lats) + pad],
  ]
}

export function pointAlongRoute(
  coordinates: readonly (readonly [number, number])[],
  t: number,
): [number, number] {
  if (coordinates.length === 0) return [0, 0]
  const clamped = Math.min(1, Math.max(0, t))
  const position = clamped * (coordinates.length - 1)
  const lower = Math.floor(position)
  const upper = Math.min(coordinates.length - 1, lower + 1)
  const fraction = position - lower
  const from = coordinates[lower]!
  const to = coordinates[upper]!
  return [
    from[0] + (to[0] - from[0]) * fraction,
    from[1] + (to[1] - from[1]) * fraction,
  ]
}
