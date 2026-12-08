import { describe, expect, it } from 'vitest'
import {
  buildRouteCoordinates,
  pointAlongRoute,
  resolvePort,
  resolveRoute,
  routeBounds,
  TRADE_PORTS,
} from '../src/shared/map.js'
import { SEA_ROUTES } from '../src/shared/sea-routes.js'

describe('port resolution', () => {
  it('matches Chinese and English aliases', () => {
    expect(resolvePort('深圳蛇口')?.id).toBe('shenzhen')
    expect(resolvePort('Busan')?.id).toBe('busan')
    expect(resolvePort('上海港')?.id).toBe('shanghai')
    expect(resolvePort('Pusan')?.id).toBe('busan')
    expect(resolvePort('仁川')?.id).toBe('incheon')
    expect(resolvePort('未知港口')).toBeUndefined()
    expect(resolvePort('a')).toBeUndefined()
  })

  it('prefers an exact alias over a substring', () => {
    expect(resolvePort('青岛')?.id).toBe('qingdao')
    expect(resolvePort('宁波舟山')?.id).toBe('ningbo')
  })
})

describe('trade route geometry', () => {
  it('defaults to Shanghai and Busan', () => {
    const route = resolveRoute('', '')
    expect(route.origin.id).toBe('shanghai')
    expect(route.destination.id).toBe('busan')
    expect(route.originMatched).toBe(false)
    expect(route.destinationMatched).toBe(false)
    expect(route.source).toBe('searoute')
  })

  it('uses the precomputed sea route for supported ports', () => {
    const route = resolveRoute('深圳', '釜山')
    expect(route.source).toBe('searoute')
    expect(route.distanceKm).toBeGreaterThan(2_000)
    expect(route.coordinates[0]).toEqual([113.8667, 22.4667])
    expect(route.coordinates.at(-1)).toEqual([129.0333, 35.1])
    expect(route.coordinates.length).toBeGreaterThan(10)
    expect(route.coordinates).not.toEqual(buildRouteCoordinates(route.origin, route.destination))
  })

  it('keeps every precomputed route inside the archive bounds', () => {
    expect(Object.keys(SEA_ROUTES)).toHaveLength(TRADE_PORTS.length * TRADE_PORTS.length)
    for (const [key, entry] of Object.entries(SEA_ROUTES)) {
      expect(entry.coordinates.length, key).toBeGreaterThan(0)
      expect(entry.distanceKm, key).toBeGreaterThanOrEqual(0)
      for (const [lon, lat] of entry.coordinates) {
        expect(lon, key).toBeGreaterThanOrEqual(105)
        expect(lon, key).toBeLessThanOrEqual(135)
        expect(lat, key).toBeGreaterThanOrEqual(20)
        expect(lat, key).toBeLessThanOrEqual(45)
      }
    }
  })

  it('interpolates a point and keeps the route bounds stable', () => {
    const route = resolveRoute('上海', '釜山')
    const midpoint = pointAlongRoute(route.coordinates, 0.5)
    expect(Number.isFinite(midpoint[0])).toBe(true)
    expect(Number.isFinite(midpoint[1])).toBe(true)
    const [[west, south], [east, north]] = routeBounds(route)
    for (const [lon, lat] of route.coordinates) {
      expect(lon).toBeGreaterThanOrEqual(west)
      expect(lon).toBeLessThanOrEqual(east)
      expect(lat).toBeGreaterThanOrEqual(south)
      expect(lat).toBeLessThanOrEqual(north)
    }
  })

  it('has a stable catalog', () => {
    expect(TRADE_PORTS.length).toBeGreaterThanOrEqual(15)
    expect(new Set(TRADE_PORTS.map(port => port.id)).size).toBe(TRADE_PORTS.length)
    expect(TRADE_PORTS.some(port => port.country === 'CN')).toBe(true)
    expect(TRADE_PORTS.some(port => port.country === 'KR')).toBe(true)
  })
})
