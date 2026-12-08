import { useState, type FormEvent } from 'react'
import {
  STUDIO_ACCOUNT_MAX_NAME,
  STUDIO_ACCOUNT_MAX_PASSWORD,
  STUDIO_ACCOUNT_MIN_PASSWORD,
  type StudioAccountSession,
  type StudioAccountSummary,
} from '../../shared/studio-account'
import { StudioIcon } from './studio/StudioIcon'

interface AccountSettingsProps {
  readonly session?: StudioAccountSession
  readonly onLogin: (name: string, password: string) => Promise<void>
  readonly onRegister: (name: string, password: string) => Promise<void>
  readonly onLogout: () => Promise<void>
  readonly onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>
  readonly onDeleteAccount: (password: string) => Promise<void>
}

type AccountMode = 'idle' | 'login' | 'register' | 'password' | 'delete'

function initialOf(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '?'
}

function isDefaultGuest(account: StudioAccountSummary): boolean {
  return account.guest
}

export function AccountSettings({
  session,
  onLogin,
  onRegister,
  onLogout,
  onChangePassword,
  onDeleteAccount,
}: AccountSettingsProps) {
  const [mode, setMode] = useState<AccountMode>('idle')
  const [selected, setSelected] = useState<StudioAccountSummary>()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  if (session === undefined) {
    return (
      <section className="tf-settings__section tf-account" aria-label="账户">
        <div className="tf-account-loading">
          <StudioIcon name="user" size={16} />
          正在读取账户…
        </div>
      </section>
    )
  }

  const current = session.account
  const resetForm = () => {
    setMode('idle')
    setSelected(undefined)
    setName('')
    setPassword('')
    setConfirm('')
    setCurrentPassword('')
    setNewPassword('')
    setError('')
  }

  const execute = async (action: () => Promise<void>): Promise<void> => {
    setPending(true)
    setError('')
    try {
      await action()
      resetForm()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '操作失败，请重试')
    } finally {
      setPending(false)
    }
  }

  const openMode = (next: AccountMode): void => {
    setMode(next)
    setSelected(undefined)
    setError('')
    setName('')
    setPassword('')
    setConfirm('')
    setCurrentPassword('')
    setNewPassword('')
  }

  const switchTo = (account: StudioAccountSummary): void => {
    if (account.id === current.id || pending) return
    if (account.guest) {
      void execute(() => onLogin(account.name, ''))
      return
    }
    setSelected(account)
    setMode('login')
    setError('')
    setPassword('')
  }

  const submitLogin = (event: FormEvent): void => {
    event.preventDefault()
    if (selected === undefined) return
    void execute(() => onLogin(selected.name, password))
  }

  const submitRegister = (event: FormEvent): void => {
    event.preventDefault()
    const accountName = name.trim()
    if (accountName === '') {
      setError('请输入账户名')
      return
    }
    if (password === '') {
      setError('请输入密码')
      return
    }
    if (password !== confirm) {
      setError('两次输入的密码不一致')
      return
    }
    void execute(() => onRegister(accountName, password))
  }

  const submitPassword = (event: FormEvent): void => {
    event.preventDefault()
    if (currentPassword === '') {
      setError('请输入当前密码')
      return
    }
    if (newPassword === '') {
      setError('请输入新密码')
      return
    }
    if (newPassword !== confirm) {
      setError('两次输入的新密码不一致')
      return
    }
    void execute(() => onChangePassword(currentPassword, newPassword))
  }

  const submitDelete = (event: FormEvent): void => {
    event.preventDefault()
    if (current.hasPassword && password === '') {
      setError('请输入当前账户密码')
      return
    }
    void execute(() => onDeleteAccount(password))
  }

  const formHead = (title: string) => (
    <div className="tf-account-form__head">
      <strong>{title}</strong>
      <button type="button" className="tf-icon-button" onClick={resetForm} aria-label="取消">
        <StudioIcon name="close" size={14} />
      </button>
    </div>
  )

  return (
    <section className="tf-settings__section tf-account" aria-label="账户">
      <div className="tf-settings__label">
        <div>
          <h3>账户与工具库</h3>
          <p>自定义工具、流程和运行记录按账户隔离；所有账户权限相同。</p>
        </div>
        <span className="tf-account-label">Account</span>
      </div>

      <div className="tf-account-current">
        <span className="tf-account-avatar" aria-hidden="true">{initialOf(current.name)}</span>
        <div className="tf-account-current__body">
          <div className="tf-account-current__title">
            <strong>{current.name}</strong>
            {current.guest && <em>默认</em>}
            {current.builtin && !current.guest && <em>预置</em>}
          </div>
          <p>
            {current.toolCount} 个自定义工具 · {current.guest ? '无需密码' : '已设置密码'}
          </p>
        </div>
        <span className="tf-account-current__badge">当前账户</span>
      </div>

      <div className="tf-account-actions">
        <button
          type="button"
          className="tf-button tf-button--primary"
          onClick={() => openMode('register')}
          disabled={pending}
        >
          <StudioIcon name="plus" size={12} />
          新建账户
        </button>
        {!isDefaultGuest(current) && (
          <button type="button" className="tf-button" onClick={() => openMode('password')} disabled={pending}>
            修改密码
          </button>
        )}
        {!isDefaultGuest(current) && (
          <button
            type="button"
            className="tf-button"
            onClick={() => void execute(onLogout)}
            disabled={pending}
          >
            退出到游客
          </button>
        )}
        {!isDefaultGuest(current) && !current.builtin && (
          <button
            type="button"
            className="tf-button tf-account-danger"
            onClick={() => openMode('delete')}
            disabled={pending}
          >
            注销账户
          </button>
        )}
      </div>

      <div className="tf-account-list" role="list" aria-label="账户列表">
        {session.accounts.map(account => {
          const active = account.id === current.id
          return (
            <div key={account.id} className={`tf-account-row${active ? ' is-current' : ''}`} role="listitem">
              <span className="tf-account-row__avatar" aria-hidden="true">{initialOf(account.name)}</span>
              <span className="tf-account-row__body">
                <span className="tf-account-row__name">
                  {account.name}
                  {account.guest && <em>默认</em>}
                  {account.builtin && !account.guest && <em>预置</em>}
                </span>
                <small>
                  {account.toolCount} 个工具
                  {account.id === 'k' && account.usesDefaultPassword ? ' · 初始密码 K' : ''}
                  {account.guest ? ' · 无需密码' : ''}
                </small>
              </span>
              {active ? (
                <span className="tf-account-row__state">当前</span>
              ) : (
                <button
                  type="button"
                  className="tf-account-row__switch"
                  onClick={() => switchTo(account)}
                  disabled={pending}
                >
                  切换
                </button>
              )}
            </div>
          )
        })}
      </div>

      {mode === 'login' && selected !== undefined && (
        <form className="tf-account-form" onSubmit={submitLogin}>
          {formHead(`切换到「${selected.name}」`)}
          <p className="tf-account-form__hint">
            登录后，左侧流程、运行记录和自定义工具库都会切换为这个账户的内容。
          </p>
          <label className="tf-account-field">
            <span>密码</span>
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              autoComplete="current-password"
              autoFocus
              maxLength={STUDIO_ACCOUNT_MAX_PASSWORD}
              required
            />
          </label>
          {selected.id === 'k' && selected.usesDefaultPassword && (
            <p className="tf-account-form__hint">K 的初始密码为 K，可在登录后修改。</p>
          )}
          {error !== '' && <p className="tf-account-form__error" role="alert">{error}</p>}
          <div className="tf-account-form__actions">
            <button type="button" className="tf-button" onClick={resetForm} disabled={pending}>取消</button>
            <button type="submit" className="tf-button tf-button--primary" disabled={pending}>
              {pending ? '登录中…' : '登录'}
            </button>
          </div>
        </form>
      )}

      {mode === 'register' && (
        <form className="tf-account-form" onSubmit={submitRegister}>
          {formHead('新建账户')}
          <p className="tf-account-form__hint">
            新账户从空流程和空工具库开始；之后创建的流程和自定义工具只保存在这个账户下。
          </p>
          <div className="tf-account-form__grid">
            <label className="tf-account-field">
              <span>账户名</span>
              <input
                value={name}
                onChange={event => setName(event.target.value)}
                autoComplete="username"
                autoFocus
                maxLength={STUDIO_ACCOUNT_MAX_NAME}
                placeholder="例如：业务一组"
                required
              />
            </label>
            <label className="tf-account-field">
              <span>密码</span>
              <input
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                autoComplete="new-password"
                maxLength={STUDIO_ACCOUNT_MAX_PASSWORD}
                required
              />
            </label>
            <label className="tf-account-field">
              <span>确认密码</span>
              <input
                type="password"
                value={confirm}
                onChange={event => setConfirm(event.target.value)}
                autoComplete="new-password"
                maxLength={STUDIO_ACCOUNT_MAX_PASSWORD}
                required
              />
            </label>
          </div>
          <p className="tf-account-form__hint">
            密码至少 {STUDIO_ACCOUNT_MIN_PASSWORD} 个字符。账户名不区分大小写。
          </p>
          {error !== '' && <p className="tf-account-form__error" role="alert">{error}</p>}
          <div className="tf-account-form__actions">
            <button type="button" className="tf-button" onClick={resetForm} disabled={pending}>取消</button>
            <button type="submit" className="tf-button tf-button--primary" disabled={pending}>
              {pending ? '创建中…' : '创建并登录'}
            </button>
          </div>
        </form>
      )}

      {mode === 'password' && (
        <form className="tf-account-form" onSubmit={submitPassword}>
          {formHead('修改密码')}
          <p className="tf-account-form__hint">
            修改后会重新签发当前会话；其他已打开的页面需要重新登录。
          </p>
          <div className="tf-account-form__grid">
            <label className="tf-account-field">
              <span>当前密码</span>
              <input
                type="password"
                value={currentPassword}
                onChange={event => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
                autoFocus
                maxLength={STUDIO_ACCOUNT_MAX_PASSWORD}
                required
              />
            </label>
            <label className="tf-account-field">
              <span>新密码</span>
              <input
                type="password"
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                autoComplete="new-password"
                maxLength={STUDIO_ACCOUNT_MAX_PASSWORD}
                required
              />
            </label>
            <label className="tf-account-field">
              <span>确认新密码</span>
              <input
                type="password"
                value={confirm}
                onChange={event => setConfirm(event.target.value)}
                autoComplete="new-password"
                maxLength={STUDIO_ACCOUNT_MAX_PASSWORD}
                required
              />
            </label>
          </div>
          {error !== '' && <p className="tf-account-form__error" role="alert">{error}</p>}
          <div className="tf-account-form__actions">
            <button type="button" className="tf-button" onClick={resetForm} disabled={pending}>取消</button>
            <button type="submit" className="tf-button tf-button--primary" disabled={pending}>
              {pending ? '保存中…' : '保存新密码'}
            </button>
          </div>
        </form>
      )}

      {mode === 'delete' && (
        <form className="tf-account-form" onSubmit={submitDelete}>
          {formHead('注销账户')}
          <p className="tf-account-form__danger">
            注销「{current.name}」会删除这个账户及其自定义工具，流程和运行记录不会删除。此操作不能撤销。
          </p>
          <label className="tf-account-field">
            <span>当前账户密码</span>
            <input
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              autoComplete="current-password"
              autoFocus
              maxLength={STUDIO_ACCOUNT_MAX_PASSWORD}
              required
            />
          </label>
          {error !== '' && <p className="tf-account-form__error" role="alert">{error}</p>}
          <div className="tf-account-form__actions">
            <button type="button" className="tf-button" onClick={resetForm} disabled={pending}>取消</button>
            <button type="submit" className="tf-button tf-account-danger" disabled={pending}>
              {pending ? '注销中…' : '确认注销'}
            </button>
          </div>
        </form>
      )}

      {mode === 'idle' && error !== '' && (
        <p className="tf-account-form__error" role="alert">{error}</p>
      )}
    </section>
  )
}
