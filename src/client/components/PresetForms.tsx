import {
  useId,
  useState,
  type FormEvent,
} from 'react'
import {
  attachmentMime,
  CONTACT_STATUS_LABELS,
  DOCUMENT_ITEMS,
  MAX_ATTACHMENT_BYTES,
  MAX_PRESET_NOTE,
  TIMELINE_STATUS_LABELS,
  type ContactPayload,
  type ContactStatus,
  type DocumentItemId,
  type DocumentPayload,
  type QuotePayload,
  type TimelinePayload,
  type TimelineStatus,
} from '../../shared/presets'
import type {
  PresetId,
  RecordFile,
} from '../../shared/types'
import { uploadFile } from '../data/api'
import { describeFailure } from '../data/errors'

interface PresetFormProps {
  presetId: PresetId
  busy: boolean
  error?: string
  onCancel: () => void
  onSubmit: (
    payload: Record<string, unknown>,
    files: readonly RecordFile[],
  ) => Promise<boolean>
}

const EMPTY_DOCUMENT: Record<DocumentItemId, boolean> = {
  invoice: false,
  packing: false,
  booking: false,
  customs: false,
}

function numberValue(value: string, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function PresetForm({
  presetId,
  busy,
  error,
  onCancel,
  onSubmit,
}: PresetFormProps) {
  const prefix = useId()
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    if (presetId === 'quote') initial.currency = 'USD'
    if (presetId === 'contact') initial.status = 'contacted'
    if (presetId === 'timeline') initial.status = 'asked'
    return initial
  })
  const [checked, setChecked] = useState(EMPTY_DOCUMENT)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [localError, setLocalError] = useState<string>()
  const [uploading, setUploading] = useState(false)
  const pending = busy || uploading

  const id = (name: string): string => `${prefix}-${name}`
  const value = (name: string): string => values[name] ?? ''
  const set = (name: string, next: string): void => {
    setValues(current => ({ ...current, [name]: next }))
  }

  const field = (
    name: string,
    label: string,
    options: {
      required?: boolean
      type?: string
      placeholder?: string
      min?: number
      max?: number
      step?: number
      accept?: string
    } = {},
  ) => (
    <label className="tf-preset-field" htmlFor={id(name)}>
      <span>{label}{options.required ? <b aria-hidden="true"> *</b> : null}</span>
      <input
        id={id(name)}
        type={options.type ?? 'text'}
        value={value(name)}
        onChange={event => set(name, event.target.value)}
        placeholder={options.placeholder}
        required={options.required}
        min={options.min}
        max={options.max}
        step={options.step}
        accept={options.accept}
        disabled={pending}
      />
    </label>
  )

  const noteField = (
    <label className="tf-preset-field tf-preset-field--wide" htmlFor={id('note')}>
      <span>备注</span>
      <textarea
        id={id('note')}
        value={value('note')}
        onChange={event => set('note', event.target.value)}
        rows={2}
        maxLength={MAX_PRESET_NOTE}
        disabled={pending}
      />
    </label>
  )

  const addFiles = (list: FileList | null): void => {
    if (list === null) return
    const next = [...selectedFiles]
    for (const file of Array.from(list)) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        setLocalError('附件不能超过 5 MB。')
        continue
      }
      if (attachmentMime(file.name, file.type) === undefined) {
        setLocalError('不支持这种附件类型。')
        continue
      }
      if (!next.some(item => item.name === file.name && item.size === file.size)) {
        next.push(file)
      }
    }
    setSelectedFiles(next)
  }

  const build = (): Record<string, unknown> | string => {
    if (presetId === 'quote') {
      const forwarder = value('forwarder').trim()
      if (forwarder === '') return '请填写货代或船司。'
      if (value('price').trim() === '') return '请填写价格。'
      const price = numberValue(value('price'), Number.NaN)
      if (!Number.isFinite(price) || price < 0) return '价格必须是非负数字。'
      const transitDays = numberValue(value('transitDays'))
      if (!Number.isInteger(transitDays) || transitDays < 0 || transitDays > 365) {
        return '时效必须是 0–365 的整数天。'
      }
      const destinationFee = numberValue(value('destinationFee'))
      if (destinationFee < 0) return '目的港费用必须是非负数字。'
      if (value('validUntil').trim() !== ''
        && Number.isNaN(Date.parse(value('validUntil')))) {
        return '有效期不是有效日期。'
      }
      const payload: QuotePayload = {
        forwarder,
        carrier: value('carrier').trim(),
        price,
        currency: value('currency') === 'CNY' ? 'CNY' : 'USD',
        route: value('route').trim(),
        schedule: value('schedule').trim(),
        transitDays,
        destinationFee,
        validUntil: value('validUntil').trim(),
        note: value('note').trim(),
      }
      return payload as unknown as Record<string, unknown>
    }
    if (presetId === 'contact') {
      const name = value('name').trim()
      if (name === '') return '请填写联系人。'
      const status = (value('status') || 'contacted') as ContactStatus
      const payload: ContactPayload = {
        name,
        company: value('company').trim(),
        routes: value('routes').trim(),
        status,
        note: value('note').trim(),
      }
      return payload as unknown as Record<string, unknown>
    }
    if (presetId === 'timeline') {
      if (value('remindAt').trim() !== ''
        && Number.isNaN(Date.parse(value('remindAt')))) {
        return '提醒时间不是有效日期。'
      }
      const status = (value('status') || 'asked') as TimelineStatus
      const payload: TimelinePayload = {
        status,
        nextAction: value('nextAction').trim(),
        remindAt: value('remindAt').trim(),
        note: value('note').trim(),
      }
      return payload as unknown as Record<string, unknown>
    }
    const payload: DocumentPayload = {
      items: DOCUMENT_ITEMS.map(item => ({
        id: item.id,
        checked: checked[item.id],
      })),
      note: value('note').trim(),
    }
    return payload as unknown as Record<string, unknown>
  }

  const submit = async (event: FormEvent): Promise<void> => {
    event.preventDefault()
    setLocalError(undefined)
    const built = build()
    if (typeof built === 'string') {
      setLocalError(built)
      return
    }
    setUploading(true)
    try {
      const metadata: RecordFile[] = []
      for (const file of selectedFiles) {
        metadata.push(await uploadFile(file))
      }
      await onSubmit(built, metadata)
    } catch (cause) {
      setLocalError(describeFailure(cause))
    } finally {
      setUploading(false)
    }
  }

  return (
    <form className="tf-preset-form" onSubmit={event => void submit(event)}>
      <div className="tf-preset-form__head">
        <strong>{presetId === 'quote' ? '报价记录'
          : presetId === 'contact' ? '联系人'
            : presetId === 'timeline' ? '状态时间线' : '单证记录'}</strong>
        <button
          type="button"
          className="tf-preset-form__close"
          onClick={onCancel}
          disabled={pending}
          aria-label="收起表单"
        >
          ×
        </button>
      </div>

      <div className="tf-preset-form__grid">
        {presetId === 'quote' ? (
          <>
            {field('forwarder', '货代 / 船司', { required: true, placeholder: '例如：釜山快航' })}
            {field('price', '价格', {
              required: true, type: 'number', min: 0, step: 0.01, placeholder: '680',
            })}
            <label className="tf-preset-field" htmlFor={id('currency')}>
              <span>币种</span>
              <select
                id={id('currency')}
                value={value('currency') || 'USD'}
                onChange={event => set('currency', event.target.value)}
                disabled={pending}
              >
                <option value="USD">USD</option>
                <option value="CNY">CNY</option>
              </select>
            </label>
            {field('carrier', '承运人', { placeholder: '船司或航线' })}
            {field('route', '航线', { placeholder: '深圳 → 釜山' })}
            {field('schedule', '船期', { placeholder: '每周三 / 周六' })}
            {field('transitDays', '时效（天）', {
              type: 'number', min: 0, max: 365, step: 1,
            })}
            {field('destinationFee', '目的港费用', {
              type: 'number', min: 0, step: 0.01,
            })}
            {field('validUntil', '有效期', { type: 'date' })}
          </>
        ) : presetId === 'contact' ? (
          <>
            {field('name', '联系人', { required: true, placeholder: '姓名' })}
            {field('company', '公司', { placeholder: '货代或报关行' })}
            {field('routes', '优势航线', { placeholder: '中国 → 釜山' })}
            <label className="tf-preset-field" htmlFor={id('status')}>
              <span>合作状态</span>
              <select
                id={id('status')}
                value={value('status') || 'contacted'}
                onChange={event => set('status', event.target.value)}
                disabled={pending}
              >
                {(Object.keys(CONTACT_STATUS_LABELS) as ContactStatus[]).map(status => (
                  <option key={status} value={status}>{CONTACT_STATUS_LABELS[status]}</option>
                ))}
              </select>
            </label>
          </>
        ) : presetId === 'timeline' ? (
          <>
            <label className="tf-preset-field" htmlFor={id('status')}>
              <span>状态</span>
              <select
                id={id('status')}
                value={value('status') || 'asked'}
                onChange={event => set('status', event.target.value)}
                disabled={pending}
              >
                {(Object.keys(TIMELINE_STATUS_LABELS) as TimelineStatus[]).map(status => (
                  <option key={status} value={status}>{TIMELINE_STATUS_LABELS[status]}</option>
                ))}
              </select>
            </label>
            {field('nextAction', '下一步动作', { placeholder: '例如：确认目的港费用' })}
            {field('remindAt', '提醒时间', { type: 'datetime-local' })}
          </>
        ) : (
          <>
            <div className="tf-preset-documents tf-preset-field--wide">
              {DOCUMENT_ITEMS.map(item => (
                <label key={item.id} className="tf-preset-check">
                  <input
                    type="checkbox"
                    checked={checked[item.id]}
                    onChange={event => setChecked(current => ({
                      ...current,
                      [item.id]: event.target.checked,
                    }))}
                    disabled={pending}
                  />
                  <span>{item.name}</span>
                </label>
              ))}
            </div>
            <label className="tf-preset-field tf-preset-field--wide" htmlFor={id('files')}>
              <span>附件</span>
              <input
                id={id('files')}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.txt,.zip"
                disabled={pending}
                onChange={event => {
                  addFiles(event.target.files)
                  event.target.value = ''
                }}
              />
              <small>PDF、图片、Word、Excel、文本或 ZIP；单个不超过 5 MB。</small>
            </label>
            {selectedFiles.length > 0 ? (
              <ul className="tf-preset-files tf-preset-field--wide">
                {selectedFiles.map((file, index) => (
                  <li key={`${file.name}-${file.size}-${index}`}>
                    <span>{file.name}</span>
                    <small>{Math.round(file.size / 1024)} KB</small>
                    <button
                      type="button"
                      onClick={() => setSelectedFiles(current => current.filter((_, item) => item !== index))}
                      disabled={pending}
                    >
                      移除
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        )}
        {noteField}
      </div>

      {localError === undefined ? null : (
        <p className="tf-preset-form__error" role="alert">{localError}</p>
      )}
      {error === undefined ? null : (
        <p className="tf-preset-form__error" role="alert">{error}</p>
      )}

      <div className="tf-preset-form__actions">
        <button type="button" className="tf-button" onClick={onCancel} disabled={pending}>
          取消
        </button>
        <button type="submit" className="tf-button tf-button--primary" disabled={pending}>
          {pending ? '提交中…' : '保存记录'}
        </button>
      </div>
    </form>
  )
}
