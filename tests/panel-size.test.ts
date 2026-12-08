import { describe, expect, it } from 'vitest'
import { clampPanelSize, parseStoredPanelSize } from '../src/client/panel-size.js'

describe('panel size helpers', () => {
  it('accepts finite positive sizes within the stored bound', () => {
    expect(parseStoredPanelSize('326')).toBe(326)
    expect(parseStoredPanelSize('160.5')).toBe(160.5)
    expect(parseStoredPanelSize('4000')).toBe(4000)
  })

  it('rejects missing, corrupt, non-positive and oversized stored sizes', () => {
    expect(parseStoredPanelSize(null)).toBeUndefined()
    expect(parseStoredPanelSize('')).toBeUndefined()
    expect(parseStoredPanelSize('abc')).toBeUndefined()
    expect(parseStoredPanelSize('NaN')).toBeUndefined()
    expect(parseStoredPanelSize('Infinity')).toBeUndefined()
    expect(parseStoredPanelSize('0')).toBeUndefined()
    expect(parseStoredPanelSize('-5')).toBeUndefined()
    expect(parseStoredPanelSize('4001')).toBeUndefined()
    expect(parseStoredPanelSize('1e9')).toBeUndefined()
  })

  it('clamps sizes to the panel bounds', () => {
    expect(clampPanelSize(326, 280, 620)).toBe(326)
    expect(clampPanelSize(100, 280, 620)).toBe(280)
    expect(clampPanelSize(900, 280, 620)).toBe(620)
    expect(clampPanelSize(500, 280, 620)).toBe(500)
  })

  it('keeps the minimum when the measured maximum is below it', () => {
    expect(clampPanelSize(500, 280, 240)).toBe(280)
  })
})
