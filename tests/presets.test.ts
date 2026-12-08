import { describe, expect, it } from 'vitest'
import {
  effectivePresetMap,
  emptyPresetMap,
  normalizePresetMap,
  presetIdFromSchema,
  presetMapFrom,
  presetRecordSchema,
  validatePresetPayload,
} from '../src/shared/presets.js'

describe('preset maps', () => {
  it('defaults every preset to off', () => {
    expect(emptyPresetMap()).toEqual({
      quote: false,
      contact: false,
      timeline: false,
      document: false,
    })
  })

  it('normalizes a complete map and rejects missing/invalid keys', () => {
    expect(normalizePresetMap({
      quote: true,
      contact: false,
      timeline: true,
      document: false,
    })).toEqual({
      ok: true,
      value: { quote: true, contact: false, timeline: true, document: false },
    })
    expect(normalizePresetMap({ quote: true }).ok).toBe(false)
    expect(normalizePresetMap({
      quote: true,
      contact: false,
      timeline: false,
      document: false,
      extra: true,
    }).ok).toBe(false)
    expect(normalizePresetMap({
      quote: 'yes',
      contact: false,
      timeline: false,
      document: false,
    }).ok).toBe(false)
  })

  it('lights up only explicit true values for lenient loaders', () => {
    expect(presetMapFrom({ quote: true, contact: 'yes' })).toEqual({
      quote: true,
      contact: false,
      timeline: false,
      document: false,
    })
  })

  it('lets a step override the process default in both directions', () => {
    const process = {
      ...emptyPresetMap(),
      quote: true,
      timeline: true,
    }
    expect(effectivePresetMap(process, { quote: false, contact: true })).toEqual({
      quote: false,
      contact: true,
      timeline: true,
      document: false,
    })
  })

  it('maps schema ids back to presets', () => {
    expect(presetRecordSchema('quote')).toBe('preset-quote')
    expect(presetIdFromSchema('preset-timeline')).toBe('timeline')
    expect(presetIdFromSchema('human-input')).toBeUndefined()
  })
})

describe('preset payloads', () => {
  it('normalizes a quote with defaults', () => {
    const result = validatePresetPayload('quote', {
      forwarder: '釜山快航',
      price: 680,
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value).toMatchObject({
        forwarder: '釜山快航',
        price: 680,
        currency: 'USD',
        transitDays: 0,
        destinationFee: 0,
        route: '',
        note: '',
      })
    }
  })

  it('rejects quote errors', () => {
    expect(validatePresetPayload('quote', { price: 1 }).ok).toBe(false)
    expect(validatePresetPayload('quote', { forwarder: 'A' }).ok).toBe(false)
    expect(validatePresetPayload('quote', { forwarder: 'A', price: -1 }).ok).toBe(false)
    expect(validatePresetPayload('quote', {
      forwarder: 'A', price: 1, validUntil: 'not-a-date',
    }).ok).toBe(false)
    expect(validatePresetPayload('quote', {
      forwarder: 'A', price: 1, extra: true,
    }).ok).toBe(false)
    expect(validatePresetPayload('quote', {
      forwarder: 'A', price: 1, currency: 'EUR',
    }).ok).toBe(false)
  })

  it('validates contacts and timelines', () => {
    expect(validatePresetPayload('contact', { name: '金敏' })).toMatchObject({
      ok: true,
      value: { name: '金敏', status: 'contacted' },
    })
    expect(validatePresetPayload('contact', { name: '', status: 'bad' }).ok).toBe(false)
    expect(validatePresetPayload('timeline', {
      status: 'quoted',
      nextAction: '确认舱位',
    }).ok).toBe(true)
    expect(validatePresetPayload('timeline', { status: 'unknown' }).ok).toBe(false)
  })

  it('normalizes document checklists and rejects duplicates', () => {
    const result = validatePresetPayload('document', {
      items: [{ id: 'invoice', checked: true }],
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      const items = result.value.items as Array<{ id: string; checked: boolean }>
      expect(items).toHaveLength(4)
      expect(items.find(item => item.id === 'invoice')?.checked).toBe(true)
      expect(items.find(item => item.id === 'packing')?.checked).toBe(false)
    }
    expect(validatePresetPayload('document', {
      items: [{ id: 'invoice', checked: true }, { id: 'invoice', checked: false }],
    }).ok).toBe(false)
    expect(validatePresetPayload('document', {
      items: [{ id: 'other', checked: true }],
    }).ok).toBe(false)
  })

  it('rejects non-objects, dangerous keys and oversized payloads', () => {
    expect(validatePresetPayload('quote', 'x').ok).toBe(false)
    expect(validatePresetPayload('quote', JSON.parse('{"__proto__":{"x":1}}')).ok).toBe(false)
    expect(validatePresetPayload('quote', {
      forwarder: 'A',
      price: 1,
      note: 'x'.repeat(17 * 1024),
    }).ok).toBe(false)
  })
})
