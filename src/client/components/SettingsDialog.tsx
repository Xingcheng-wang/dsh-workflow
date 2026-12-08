import { useEffect, useId, useRef } from 'react'
import type { StudioAccountSession } from '../../shared/studio-account'
import { FONT_SCALE_OPTIONS } from '../ui-settings'
import { AccountSettings } from './AccountSettings'

interface SettingsDialogProps {
  readonly fontScale: number
  readonly account?: StudioAccountSession
  onChange(value: number): void
  onLogin?(name: string, password: string): Promise<void>
  onRegister?(name: string, password: string): Promise<void>
  onLogout?(): Promise<void>
  onChangePassword?(currentPassword: string, newPassword: string): Promise<void>
  onDeleteAccount?(password: string): Promise<void>
  onClose(): void
}

export function SettingsDialog({
  fontScale,
  account,
  onChange,
  onLogin,
  onRegister,
  onLogout,
  onChangePassword,
  onDeleteAccount,
  onClose,
}: SettingsDialogProps) {
  const titleId = useId()
  const selectedRef = useRef<HTMLButtonElement | null>(null)
  const invokerRef = useRef<HTMLElement | null>(
    document.activeElement instanceof HTMLElement ? document.activeElement : null,
  )

  useEffect(() => {
    selectedRef.current?.focus()
    return () => {
      invokerRef.current?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const accountPanel = account !== undefined
    && onLogin !== undefined
    && onRegister !== undefined
    && onLogout !== undefined
    && onChangePassword !== undefined
    && onDeleteAccount !== undefined
    ? (
        <AccountSettings
          session={account}
          onLogin={onLogin}
          onRegister={onRegister}
          onLogout={onLogout}
          onChangePassword={onChangePassword}
          onDeleteAccount={onDeleteAccount}
        />
      )
    : null

  return (
    <div
      className="tf-modal"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="tf-dialog tf-dialog--settings"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="tf-dialog__head">
          <div>
            <div className="tf-dialog__eyebrow">流程工作台</div>
            <h2 id={titleId}>通用设置</h2>
          </div>
          <button
            type="button"
            className="tf-icon-button"
            onClick={onClose}
            aria-label="关闭设置"
          >
            ×
          </button>
        </div>

        {accountPanel}

        <section className="tf-settings__section" aria-labelledby={`${titleId}-font`}>
          <div className="tf-settings__label">
            <div>
              <h3 id={`${titleId}-font`}>界面字号</h3>
              <p>调整工作台内文字与卡片的整体大小，立即生效。</p>
            </div>
            <button
              type="button"
              className="tf-settings__reset"
              onClick={() => onChange(1)}
              disabled={fontScale === 1}
            >
              恢复标准
            </button>
          </div>

          <div className="tf-font-options" role="radiogroup" aria-label="界面字号">
            {FONT_SCALE_OPTIONS.map(option => {
              const active = option.value === fontScale
              return (
                <button
                  key={option.value}
                  ref={active ? selectedRef : undefined}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className="tf-font-option"
                  onClick={() => onChange(option.value)}
                >
                  <strong style={{ fontSize: `${Math.round(16 * option.value)}px` }}>
                    {option.label}
                  </strong>
                  <small>{option.hint}</small>
                </button>
              )
            })}
          </div>

          <div className="tf-font-preview" aria-hidden="true">
            <span className="tf-font-preview__eyebrow">预览 · 中韩海运</span>
            <p>流程工作台把流程、能力、信息和航线放在同一张桌面上。</p>
            <small>字号保存在当前浏览器，只影响这个工作台。</small>
          </div>
        </section>

        <div className="tf-dialog__actions">
          <button type="button" className="tf-button tf-button--primary" onClick={onClose}>
            完成
          </button>
        </div>
      </div>
    </div>
  )
}
