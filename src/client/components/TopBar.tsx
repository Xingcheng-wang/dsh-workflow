import type { ProcessRecord } from '../../shared/types'
import type { ConnectionState } from '../data/events'
import type { Theme } from '../theme'
import type { ViewMode } from '../view'

interface TopBarProps {
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
  theme: Theme
  onThemeToggle: () => void
  connection: ConnectionState
  selected: ProcessRecord | undefined
  mapOpen: boolean
  onToggleMap: () => void
  onOpenSettings: () => void
  onOpenTour: () => void
  railOpen: boolean
  inspectorOpen: boolean
  onToggleRail: () => void
  onToggleInspector: () => void
  onCreate: () => void
  createDisabled?: boolean
}

const CONNECTION_LABEL: Record<ConnectionState, string> = {
  connecting: '正在连接',
  online: '实时同步',
  offline: '重连中',
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function RailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 5h16M4 12h16M4 19h16" />
      <path d="M8 5v14" opacity="0.55" />
    </svg>
  )
}

function InspectorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" />
      <path d="M15 4v16" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5L17 7M7 17l-1.5 1.5" />
      <circle cx="12" cy="12" r="7.2" opacity="0.45" />
    </svg>
  )
}

function HelpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.7 9.2a2.5 2.5 0 1 1 3.7 2.3c-.9.5-1.4 1-1.4 2" />
      <path d="M12 17h.01" />
    </svg>
  )
}

function MapIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
    </svg>
  )
}

export function TopBar({
  mode,
  onModeChange,
  theme,
  onThemeToggle,
  connection,
  selected,
  mapOpen,
  onToggleMap,
  onOpenSettings,
  onOpenTour,
  railOpen,
  inspectorOpen,
  onToggleRail,
  onToggleInspector,
  onCreate,
  createDisabled = false,
}: TopBarProps) {
  return (
    <header className="tf-topbar">
      <div className="tf-brand">
        <span className="tf-brand__mark" aria-hidden="true">TF</span>
        <div className="tf-brand__text">
          <div className="tf-brand__name">流程工作台</div>
          <nav className="tf-crumbs" aria-label="面包屑">
            <span>流程库</span>
            {selected ? (
              <>
                <span className="tf-crumbs__sep" aria-hidden="true">/</span>
                <span className="tf-crumbs__current">{selected.name}</span>
              </>
            ) : null}
          </nav>
        </div>
      </div>

      <div className="tf-sync" data-state={connection} aria-live="polite">
        <span className="tf-sync__dot" aria-hidden="true" />
        {CONNECTION_LABEL[connection]}
      </div>

      <div className="tf-topbar__actions">
        {mode === 'pro' ? (
          <>
            <button
              type="button"
              className="tf-icon-button tf-compact-only"
              onClick={onToggleRail}
              aria-expanded={railOpen}
              aria-label={railOpen ? '关闭流程库' : '打开流程库'}
              title="流程库"
              data-tour="compact-rail"
            >
              <RailIcon />
            </button>
            <button
              type="button"
              className="tf-icon-button tf-compact-only"
              onClick={onToggleInspector}
              aria-expanded={inspectorOpen}
              aria-label={inspectorOpen ? '关闭检查器' : '打开检查器'}
              title="检查器"
              data-tour="compact-inspector"
            >
              <InspectorIcon />
            </button>
          </>
        ) : null}

        <div className="tf-segmented" role="group" aria-label="视图模式">
          <button
            type="button"
            aria-pressed={mode === 'focus'}
            onClick={() => onModeChange('focus')}
          >
            专注
          </button>
          <button
            type="button"
            aria-pressed={mode === 'pro'}
            onClick={() => onModeChange('pro')}
          >
            专业
          </button>
        </div>

        <button
          type="button"
          className="tf-icon-button"
          onClick={onOpenTour}
          aria-label="打开新手教程"
          title="新手教程"
          data-tour="tour"
        >
          <HelpIcon />
        </button>

        <button
          type="button"
          className="tf-icon-button"
          onClick={onToggleMap}
          aria-pressed={mapOpen}
          aria-label={mapOpen ? '关闭地图' : '展开地图'}
          title={mapOpen ? '关闭地图' : '展开地图'}
          data-tour="map"
        >
          <MapIcon />
        </button>

        <button
          type="button"
          className="tf-icon-button"
          onClick={onThemeToggle}
          aria-label={theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>

        <button
          type="button"
          className="tf-icon-button"
          onClick={onOpenSettings}
          aria-label="打开通用设置"
          title="通用设置"
          data-tour="settings"
        >
          <SettingsIcon />
        </button>

        <button
          type="button"
          className="tf-button tf-button--primary"
          onClick={onCreate}
          disabled={createDisabled}
          title={createDisabled ? '请先保存当前修改' : undefined}
        >
          新建流程
        </button>
      </div>
    </header>
  )
}
