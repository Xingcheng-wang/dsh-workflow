import { useEffect, useState } from 'react'

export interface FontScaleOption {
  readonly value: number
  readonly label: string
  readonly hint: string
}

export const FONT_SCALE_OPTIONS: readonly FontScaleOption[] = [
  { value: 0.9, label: '小', hint: '90%' },
  { value: 1, label: '标准', hint: '100%' },
  { value: 1.1, label: '大', hint: '110%' },
  { value: 1.2, label: '特大', hint: '120%' },
]

export interface UiSettings {
  readonly fontScale: number
}

const STORAGE_KEY = 'trade-flow.ui.v1'
const DEFAULT_SETTINGS: UiSettings = { fontScale: 1 }

function isFontScale(value: unknown): value is number {
  return FONT_SCALE_OPTIONS.some(option => option.value === value)
}

export function loadUiSettings(): UiSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as { fontScale?: unknown }
    return isFontScale(parsed.fontScale)
      ? { fontScale: parsed.fontScale }
      : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveUiSettings(settings: UiSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Local storage can be unavailable in hardened browsers.
  }
}

export function useUiSettings(): {
  settings: UiSettings
  setFontScale(value: number): void
} {
  const [settings, setSettings] = useState<UiSettings>(loadUiSettings)

  useEffect(() => {
    saveUiSettings(settings)
  }, [settings])

  return {
    settings,
    setFontScale: (value: number) => {
      if (!isFontScale(value)) return
      setSettings(current => current.fontScale === value
        ? current
        : { ...current, fontScale: value })
    },
  }
}
