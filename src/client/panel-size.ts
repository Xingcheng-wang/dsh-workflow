export const PANEL_STORAGE_PREFIX = 'trade-flow.studio.panel.v1.'
export const MAX_STORED_PANEL_SIZE = 4_000

export function parseStoredPanelSize(raw: string | null): number | undefined {
  if (raw === null) return undefined
  const value = Number(raw)
  return Number.isFinite(value) && value > 0 && value <= MAX_STORED_PANEL_SIZE
    ? value
    : undefined
}

export function clampPanelSize(value: number, min: number, max: number): number {
  const limit = Math.max(min, max)
  return Math.min(limit, Math.max(min, value))
}
