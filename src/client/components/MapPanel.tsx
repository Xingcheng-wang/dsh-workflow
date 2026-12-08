import { useEffect, useRef, useState } from 'react'
import maplibregl, {
  type GeoJSONSource,
  type GeoJSONSourceSpecification,
  type Map as MapLibreMap,
  type Marker,
} from 'maplibre-gl'
import { Protocol } from 'pmtiles'
import {
  pointAlongRoute,
  resolveRoute,
  routeBounds,
  TRADE_PORTS,
  type PortPoint,
  type TradeRoute,
} from '../../shared/map'
import { MAP_ASSET_URL } from '../../shared/routes'
import type { Lane } from '../../shared/types'
import { buildMapStyle, MAP_COLORS } from '../map/style'
import type { Theme } from '../theme'
import { RouteSketch } from './RouteSketch'

interface MapPanelProps {
  mode: 'split' | 'full'
  theme: Theme
  lane: Lane
  onClose: () => void
  onToggleFull: () => void
}

interface FallbackState {
  readonly title: string
  readonly message: string
}

interface LineFeature {
  readonly type: 'Feature'
  readonly properties: Record<string, unknown>
  readonly geometry: {
    readonly type: 'LineString'
    readonly coordinates: Array<[number, number]>
  }
}

const REFERENCE_PORT_IDS = ['shanghai', 'ningbo', 'qingdao', 'busan', 'incheon', 'gwangyang']

let protocolReady = false
function ensurePmtilesProtocol(): void {
  if (protocolReady) return
  maplibregl.addProtocol('pmtiles', new Protocol().tile)
  protocolReady = true
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return canvas.getContext('webgl2') !== null || canvas.getContext('webgl') !== null
  } catch {
    return false
  }
}

function routeFeature(route: TradeRoute): LineFeature {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: route.coordinates.map(point => [point[0], point[1]]),
    },
  }
}

function sourceData(route: TradeRoute): GeoJSONSourceSpecification['data'] {
  return routeFeature(route) as unknown as GeoJSONSourceSpecification['data']
}

function portElement(port: PortPoint, role: 'origin' | 'destination' | 'reference'): HTMLDivElement {
  const element = document.createElement('div')
  element.className = role === 'reference' ? 'tf-map__ref' : `tf-map__port tf-map__port--${role}`
  const dot = document.createElement('span')
  dot.className = 'tf-map__port-dot'
  const label = document.createElement('span')
  label.className = 'tf-map__port-label'
  label.textContent = port.name
  if (role === 'reference') {
    element.append(dot, label)
  } else {
    const halo = document.createElement('span')
    halo.className = 'tf-map__port-halo'
    element.append(halo, dot, label)
  }
  return element
}

export function MapPanel({
  mode,
  theme,
  lane,
  onClose,
  onToggleFull,
}: MapPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const vesselRef = useRef<Marker | null>(null)
  const portMarkersRef = useRef<Marker[]>([])
  const referenceMarkersRef = useRef<Marker[]>([])
  const timerRef = useRef<number | undefined>(undefined)
  const startRef = useRef(0)
  const route = resolveRoute(lane.origin, lane.destination)
  const routeRef = useRef(route)
  routeRef.current = route
  const [fallback, setFallback] = useState<FallbackState>()
  const [notice, setNotice] = useState<string>()

  const clearMarkers = (): void => {
    for (const marker of portMarkersRef.current) marker.remove()
    for (const marker of referenceMarkersRef.current) marker.remove()
    portMarkersRef.current = []
    referenceMarkersRef.current = []
  }

  const addRouteLayers = (map: MapLibreMap): void => {
    const current = routeRef.current
    if (map.getSource('trade-route') === undefined) {
      map.addSource('trade-route', {
        type: 'geojson',
        data: sourceData(current),
      })
    } else {
      (map.getSource('trade-route') as GeoJSONSource).setData(sourceData(current))
    }
    const colors = MAP_COLORS[theme]
    if (map.getLayer('trade-route-casing') === undefined) {
      map.addLayer({
        id: 'trade-route-casing',
        type: 'line',
        source: 'trade-route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': colors.paper,
          'line-width': 7,
          'line-opacity': 0.88,
        },
      })
    }
    if (map.getLayer('trade-route-line') === undefined) {
      map.addLayer({
        id: 'trade-route-line',
        type: 'line',
        source: 'trade-route',
        layout: { 'line-cap': 'butt', 'line-join': 'round' },
        paint: {
          'line-color': colors.oxblood,
          'line-width': 3,
          'line-opacity': 0.95,
          'line-dasharray': [0.1, 3, 3.9, 3],
        },
      })
    }
  }

  const addPortMarkers = (map: MapLibreMap): void => {
    clearMarkers()
    const current = routeRef.current
    const origin = new maplibregl.Marker({
      element: portElement(current.origin, 'origin'),
      anchor: 'left',
    }).setLngLat([current.origin.lon, current.origin.lat]).addTo(map)
    const destination = new maplibregl.Marker({
      element: portElement(current.destination, 'destination'),
      anchor: 'right',
    }).setLngLat([current.destination.lon, current.destination.lat]).addTo(map)
    portMarkersRef.current = [origin, destination]

    const chosen = new Set([current.origin.id, current.destination.id])
    const references = REFERENCE_PORT_IDS
      .filter(id => !chosen.has(id))
      .map(id => TRADE_PORTS.find(port => port.id === id))
      .filter((port): port is PortPoint => port !== undefined)
    referenceMarkersRef.current = references.map(port =>
      new maplibregl.Marker({ element: portElement(port, 'reference'), anchor: 'left' })
        .setLngLat([port.lon, port.lat])
        .addTo(map))
    updateReferenceVisibility(map)
  }

  const updateReferenceVisibility = (map: MapLibreMap): void => {
    const visible = map.getZoom() >= 4.8
    for (const marker of referenceMarkersRef.current) {
      marker.getElement().style.display = visible ? '' : 'none'
    }
  }

  const fitRoute = (map: MapLibreMap): void => {
    map.fitBounds(routeBounds(routeRef.current), {
      padding: { top: 54, bottom: 54, left: 54, right: 54 },
      duration: 0,
      maxZoom: 7.2,
    })
  }

  const placeVessel = (t: number): void => {
    const vessel = vesselRef.current
    if (vessel === null) return
    const [lon, lat] = pointAlongRoute(routeRef.current.coordinates, t)
    vessel.setLngLat([lon, lat])
  }

  const startAnimation = (map: MapLibreMap): void => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      placeVessel(0.55)
      return
    }
    startRef.current = performance.now()
    const tick = (): void => {
      const currentMap = mapRef.current
      if (currentMap === null) return
      const elapsed = performance.now() - startRef.current
      placeVessel((elapsed % 14_000) / 14_000)
      const phase = ((elapsed % 4_000) / 4_000) * 3.9 + 0.05
      currentMap.setPaintProperty('trade-route-line', 'line-dasharray', [phase, 3, 4 - phase, 3])
      timerRef.current = window.setTimeout(tick, 110)
    }
    timerRef.current = window.setTimeout(tick, 110)
  }

  useEffect(() => {
    const container = containerRef.current
    if (container === null) return
    let cancelled = false
    setFallback(undefined)
    setNotice(undefined)
    if (!webglAvailable()) {
      setFallback({
        title: '当前环境不支持矢量地图',
        message: '已切换到内置航线示意图，流程编辑与运行不受影响。',
      })
      return
    }
    ensurePmtilesProtocol()
    const mapUrl = new URL(MAP_ASSET_URL, window.location.href).href

    void (async () => {
      let available = false
      try {
        const response = await fetch(MAP_ASSET_URL, { method: 'HEAD' })
        available = response.ok
      } catch {
        available = false
      }
      if (cancelled) return
      if (!available) {
        setFallback({
          title: '离线底图未安装',
          message: 'assets/east-asia.pmtiles 尚未就绪，已显示航线示意图。',
        })
        return
      }

      const map = new maplibregl.Map({
        container,
        style: buildMapStyle(theme, mapUrl),
        center: [122, 32],
        zoom: 4,
        minZoom: 2,
        maxZoom: 8,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        renderWorldCopies: false,
      })
      mapRef.current = map
      map.touchZoomRotate.disableRotation()
      map.addControl(new maplibregl.NavigationControl({ showCompass: false, visualizePitch: false }), 'top-right')
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left')
      map.on('error', event => {
        const message = event.error instanceof Error ? event.error.message : ''
        if (message.includes('404') || message.toLowerCase().includes('failed to fetch')) {
          setNotice('部分底图瓦片加载失败，航线仍可查看。')
        }
      })

      const vessel = document.createElement('div')
      vessel.className = 'tf-map__vessel'
      vesselRef.current = new maplibregl.Marker({ element: vessel, anchor: 'center' })
        .setLngLat([routeRef.current.origin.lon, routeRef.current.origin.lat])
        .addTo(map)

      map.on('load', () => {
        if (cancelled) return
        addRouteLayers(map)
        addPortMarkers(map)
        fitRoute(map)
        startAnimation(map)
      })
      map.on('zoom', () => updateReferenceVisibility(map))
    })()

    return () => {
      cancelled = true
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current)
      timerRef.current = undefined
      clearMarkers()
      vesselRef.current?.remove()
      vesselRef.current = null
      mapRef.current?.remove()
      mapRef.current = null
    }
    // The map is intentionally rebuilt for a theme change; the route is updated separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme])

  useEffect(() => {
    const map = mapRef.current
    if (map === null || !map.isStyleLoaded() || map.getSource('trade-route') === undefined) return
    ;(map.getSource('trade-route') as GeoJSONSource).setData(sourceData(route))
    addPortMarkers(map)
    fitRoute(map)
    startRef.current = performance.now()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) placeVessel(0.55)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lane.origin, lane.destination])

  const unmatched = !route.originMatched || !route.destinationMatched

  return (
    <section
      className={`tf-map ${mode === 'full' ? 'tf-map--full' : 'tf-map--split'}`}
      aria-label="中韩航线地图"
    >
      <header className="tf-map__head">
        <div>
          <div className="tf-map__eyebrow">计划航线 · 中韩海运网络</div>
          <strong
            title="根据港口坐标与海运网络推算的计划航线，不代表实际船位"
          >
            {route.origin.name} → {route.destination.name}
            {route.distanceKm === undefined
              ? ''
              : ` · 约 ${route.distanceKm.toLocaleString('zh-CN')} km`}
            {unmatched || route.source === 'schematic' ? ' · 示意' : ''}
          </strong>
        </div>
        <div className="tf-map__actions">
          {notice === undefined ? null : <span className="tf-map__notice">{notice}</span>}
          <button type="button" className="tf-button tf-button--small" onClick={onToggleFull}>
            {mode === 'full' ? '退出全屏' : '全屏'}
          </button>
          <button
            type="button"
            className="tf-icon-button"
            onClick={onClose}
            aria-label="关闭地图"
          >
            ×
          </button>
        </div>
      </header>

      <div className="tf-map__body">
        <div
          ref={containerRef}
          className="tf-map__canvas"
          data-fallback={fallback === undefined ? undefined : 'true'}
        />
        {fallback === undefined ? null : (
          <div className="tf-map__fallback">
            <RouteSketch origin={lane.origin} destination={lane.destination} />
            <div>
              <strong>{fallback.title}</strong>
              <p>{fallback.message}</p>
            </div>
          </div>
        )}
      </div>

      <footer className="tf-map__foot">
        <span>计划航线 · 推算值 · 不代表实际船位</span>
        <span>© OpenStreetMap contributors · Protomaps · ODbL</span>
      </footer>
    </section>
  )
}
