import {
  layers as protomapsLayers,
  namedFlavor,
  type Flavor,
} from '@protomaps/basemaps'
import type { LayerSpecification, StyleSpecification } from 'maplibre-gl'
import type { Theme } from '../theme'

interface MapColors {
  readonly paper: string
  readonly stone: string
  readonly ink: string
  readonly muted: string
  readonly rule: string
  readonly ruleStrong: string
  readonly oxblood: string
  readonly steel: string
  readonly moss: string
  readonly sea: string
  readonly land: string
}

export const MAP_COLORS: Readonly<Record<Theme, MapColors>> = {
  light: {
    paper: '#f7f8f4',
    stone: '#eceeea',
    ink: '#1c2528',
    muted: '#5d6a6c',
    rule: '#c7cfc9',
    ruleStrong: '#a9b5ae',
    oxblood: '#782e2a',
    steel: '#35566b',
    moss: '#4f6f63',
    sea: '#dfe6e2',
    land: '#c6d2cb',
  },
  dark: {
    paper: '#1a2024',
    stone: '#12171a',
    ink: '#e7e3d8',
    muted: '#98a29d',
    rule: '#343d40',
    ruleStrong: '#4b575a',
    oxblood: '#c25a4d',
    steel: '#7fa3b8',
    moss: '#7fae9b',
    sea: '#162026',
    land: '#24322e',
  },
}

function ledgerFlavor(theme: Theme): Flavor {
  const colors = MAP_COLORS[theme]
  const base = namedFlavor(theme === 'dark' ? 'dark' : 'light')
  return {
    ...base,
    background: colors.sea,
    earth: colors.paper,
    water: colors.sea,
    park_a: colors.land,
    park_b: colors.land,
    wood_a: colors.land,
    wood_b: colors.land,
    scrub_a: colors.land,
    scrub_b: colors.land,
    sand: colors.rule,
    beach: colors.rule,
    glacier: colors.paper,
    boundaries: colors.ruleStrong,
    minor_casing: colors.rule,
    minor_a: colors.paper,
    minor_b: colors.paper,
    major_casing_early: colors.ruleStrong,
    major_casing_late: colors.ruleStrong,
    major: colors.paper,
    highway_casing_early: colors.ruleStrong,
    highway_casing_late: colors.ruleStrong,
    highway: colors.paper,
    railway: colors.ruleStrong,
  }
}

/**
 * Build a Ledger-themed vector style. Symbol layers are intentionally removed:
 * the client uses HTML markers for all labels, so no glyph server is needed.
 */
export function buildMapStyle(theme: Theme, mapUrl: string): StyleSpecification {
  const colors = MAP_COLORS[theme]
  const layers = protomapsLayers('protomaps', ledgerFlavor(theme), { lang: 'zh-Hans' })
    .filter(layer => layer.type !== 'symbol') as LayerSpecification[]
  const places: LayerSpecification = {
    id: 'trade-places',
    type: 'circle',
    source: 'protomaps',
    'source-layer': 'places',
    filter: [
      'all',
      ['in', ['get', 'kind'], ['literal', ['city', 'town']]],
      ['<=', ['coalesce', ['get', 'min_zoom'], 0], ['zoom']],
    ],
    paint: {
      'circle-color': colors.ink,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 8, 2.4],
      'circle-opacity': 0.32,
    },
  }
  return {
    version: 8,
    name: 'Trade Flow Ledger',
    sources: {
      protomaps: {
        type: 'vector',
        url: `pmtiles://${mapUrl}`,
        attribution: '© OpenStreetMap contributors · Protomaps',
      },
    },
    layers: [...layers, places],
  }
}
