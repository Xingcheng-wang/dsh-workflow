import {
  CONTACT_STATUS_LABELS,
  DOCUMENT_ITEMS,
  presetIdFromSchema,
  TIMELINE_STATUS_LABELS,
  type ContactPayload,
  type ContactStatus,
  type DocumentPayload,
  type QuotePayload,
  type TimelinePayload,
  type TimelineStatus,
} from '../../shared/presets'
import { fileRoute } from '../../shared/routes'
import type { RecordFile } from '../../shared/types'

interface PresetRecordViewProps {
  schemaId: string
  payload: Record<string, unknown>
  files: readonly RecordFile[]
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function number(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function FileLinks({ files }: { files: readonly RecordFile[] }) {
  if (files.length === 0) return null
  return (
    <ul className="tf-preset-record__files">
      {files.map(file => (
        <li key={file.id}>
          <a href={fileRoute(file.id)} download={file.name}>
            {file.name}
          </a>
          <small>{Math.max(1, Math.round(file.size / 1024))} KB</small>
        </li>
      ))}
    </ul>
  )
}

function QuoteView({
  payload,
  files,
}: {
  payload: Record<string, unknown>
  files: readonly RecordFile[]
}) {
  const quote = payload as unknown as Partial<QuotePayload>
  const price = number(quote.price)
  const currency = quote.currency === 'CNY' ? 'CNY' : 'USD'
  const validUntil = text(quote.validUntil)
  const expired = validUntil !== '' && Date.parse(validUntil) < Date.now()
  return (
    <div className="tf-preset-record tf-preset-record--quote">
      <div className="tf-preset-record__lead">
        <strong>{text(quote.forwarder) || '未命名货代'}</strong>
        <span className="tf-preset-record__price tf-num">
          {price === undefined ? '—' : `${currency} ${price.toLocaleString('zh-CN')}`}
        </span>
      </div>
      <dl className="tf-preset-record__grid">
        {text(quote.carrier) === '' ? null : (
          <div><dt>承运人</dt><dd>{text(quote.carrier)}</dd></div>
        )}
        {text(quote.route) === '' ? null : (
          <div><dt>航线</dt><dd>{text(quote.route)}</dd></div>
        )}
        {text(quote.schedule) === '' ? null : (
          <div><dt>船期</dt><dd>{text(quote.schedule)}</dd></div>
        )}
        <div>
          <dt>时效</dt>
          <dd className="tf-num">{number(quote.transitDays) ?? 0} 天</dd>
        </div>
        <div>
          <dt>目的港费用</dt>
          <dd className="tf-num">
            {number(quote.destinationFee) === undefined
              ? '—'
              : (number(quote.destinationFee) ?? 0).toLocaleString('zh-CN')}
          </dd>
        </div>
        {validUntil === '' ? null : (
          <div>
            <dt>有效期</dt>
            <dd className={expired ? 'is-expired' : undefined}>
              {validUntil} {expired ? '· 已过期' : ''}
            </dd>
          </div>
        )}
      </dl>
      {text(quote.note) === '' ? null : (
        <p className="tf-preset-record__note">{text(quote.note)}</p>
      )}
      <FileLinks files={files} />
    </div>
  )
}

function ContactView({
  payload,
  files,
}: {
  payload: Record<string, unknown>
  files: readonly RecordFile[]
}) {
  const contact = payload as unknown as Partial<ContactPayload>
  const status = (contact.status ?? 'contacted') as ContactStatus
  return (
    <div className="tf-preset-record tf-preset-record--contact">
      <div className="tf-preset-record__lead">
        <strong>{text(contact.name) || '未命名联系人'}</strong>
        <span className="tf-preset-record__tag">
          {CONTACT_STATUS_LABELS[status] ?? status}
        </span>
      </div>
      <dl className="tf-preset-record__grid">
        {text(contact.company) === '' ? null : (
          <div><dt>公司</dt><dd>{text(contact.company)}</dd></div>
        )}
        {text(contact.routes) === '' ? null : (
          <div><dt>优势航线</dt><dd>{text(contact.routes)}</dd></div>
        )}
      </dl>
      {text(contact.note) === '' ? null : (
        <p className="tf-preset-record__note">{text(contact.note)}</p>
      )}
      <FileLinks files={files} />
    </div>
  )
}

function TimelineView({
  payload,
  files,
}: {
  payload: Record<string, unknown>
  files: readonly RecordFile[]
}) {
  const timeline = payload as unknown as Partial<TimelinePayload>
  const status = (timeline.status ?? 'asked') as TimelineStatus
  return (
    <div className="tf-preset-record tf-preset-record--timeline">
      <div className="tf-preset-record__lead">
        <strong>{TIMELINE_STATUS_LABELS[status] ?? status}</strong>
        {text(timeline.remindAt) === '' ? null : (
          <span className="tf-preset-record__time">
            {new Date(timeline.remindAt as string).toLocaleString('zh-CN')}
          </span>
        )}
      </div>
      {text(timeline.nextAction) === '' ? null : (
        <p className="tf-preset-record__note">下一步：{text(timeline.nextAction)}</p>
      )}
      {text(timeline.note) === '' ? null : (
        <p className="tf-preset-record__note">{text(timeline.note)}</p>
      )}
      <FileLinks files={files} />
    </div>
  )
}

function DocumentView({
  payload,
  files,
}: {
  payload: Record<string, unknown>
  files: readonly RecordFile[]
}) {
  const document = payload as unknown as Partial<DocumentPayload>
  const checked = new Map(
    Array.isArray(document.items)
      ? document.items.map(item => [item.id, item.checked])
      : [],
  )
  return (
    <div className="tf-preset-record tf-preset-record--document">
      <ul className="tf-preset-checklist">
        {DOCUMENT_ITEMS.map(item => (
          <li key={item.id} data-checked={checked.get(item.id) ? 'true' : undefined}>
            <span aria-hidden="true">{checked.get(item.id) ? '✓' : '—'}</span>
            {item.name}
          </li>
        ))}
      </ul>
      {text(document.note) === '' ? null : (
        <p className="tf-preset-record__note">{text(document.note)}</p>
      )}
      <FileLinks files={files} />
    </div>
  )
}

export function PresetRecordView({
  schemaId,
  payload,
  files,
}: PresetRecordViewProps) {
  const presetId = presetIdFromSchema(schemaId)
  if (presetId === 'quote') return <QuoteView payload={payload} files={files} />
  if (presetId === 'contact') return <ContactView payload={payload} files={files} />
  if (presetId === 'timeline') return <TimelineView payload={payload} files={files} />
  if (presetId === 'document') return <DocumentView payload={payload} files={files} />
  return <pre className="tf-preset-record__raw">{JSON.stringify(payload, null, 2)}</pre>
}
