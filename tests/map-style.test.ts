import { describe, expect, it } from 'vitest'
import { buildMapStyle, MAP_COLORS } from '../src/client/map/style.js'
import { MAP_ASSET_URL } from '../src/shared/routes.js'

describe('map style', () => {
  it('uses the pmtiles protocol and no glyph-dependent symbol layers', () => {
    const style = buildMapStyle('light', `https://example.test/${MAP_ASSET_URL}`)
    expect(style.sources.protomaps).toMatchObject({
      type: 'vector',
      url: `pmtiles://https://example.test/${MAP_ASSET_URL}`,
    })
    expect(style.layers.some(layer => layer.type === 'symbol')).toBe(false)
    expect(style.glyphs).toBeUndefined()
  })

  it('places a circle layer over the places source', () => {
    const style = buildMapStyle('dark', 'https://example.test/map.pmtiles')
    const places = style.layers.find(layer => layer.id === 'trade-places')
    expect(places).toMatchObject({
      type: 'circle',
      'source-layer': 'places',
    })
  })

  it('uses the Ledger palette for both themes', () => {
    expect(MAP_COLORS.light.paper).toBe('#f7f8f4')
    expect(MAP_COLORS.dark.ink).toBe('#e7e3d8')
    expect(buildMapStyle('dark', 'https://example.test/map.pmtiles').name)
      .toBe('Trade Flow Ledger')
  })
})
