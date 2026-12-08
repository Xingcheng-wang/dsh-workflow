import { useEffect, useState } from 'react'
import {
  TOOL_HANDLERS,
  type CustomToolDefinition,
  type CustomToolHandler,
  type FormFieldDefinition,
  type FormFieldType,
} from '../../../shared/studio'
import {
  TOOL_HANDLER_LABELS,
  TOOL_ICON_OPTIONS,
  normalizeCustomTool,
} from '../../../shared/studio-tools'
import { StudioIcon } from './StudioIcon'

interface ToolEditorDialogProps {
  open: boolean
  initial?: CustomToolDefinition
  tools: readonly CustomToolDefinition[]
  onClose: () => void
  onSave: (tool: CustomToolDefinition) => Promise<void> | void
}

const PARAM_TYPES: ReadonlyArray<{ value: FormFieldType; label: string }> = [
  { value: 'text', label: '文本' },
  { value: 'textarea', label: '多行文本' },
  { value: 'number', label: '数字' },
  { value: 'date', label: '日期' },
]

const DEFAULT_PARAMS: FormFieldDefinition[] = [
  { key: 'message', label: '输入内容', type: 'text', required: false },
]

export function ToolEditorDialog({ open, initial, tools, onClose, onSave }: ToolEditorDialogProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('zap')
  const [handler, setHandler] = useState<CustomToolHandler>('log')
  const [messageTemplate, setMessageTemplate] = useState('{{message}}')
  const [promptTemplate, setPromptTemplate] = useState('')
  const [method, setMethod] = useState<CustomToolDefinition['method']>('POST')
  const [urlTemplate, setUrlTemplate] = useState('')
  const [bodyTemplate, setBodyTemplate] = useState('')
  const [dryRun, setDryRun] = useState(true)
  const [parameters, setParameters] = useState<FormFieldDefinition[]>(DEFAULT_PARAMS)
  const [errors, setErrors] = useState<readonly string[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(initial?.name ?? '')
    setDescription(initial?.description ?? '')
    setIcon(initial?.icon ?? 'zap')
    setHandler(initial?.handler ?? 'log')
    setMessageTemplate(initial?.messageTemplate ?? '{{message}}')
    setPromptTemplate(initial?.promptTemplate ?? '')
    setMethod(initial?.method ?? 'POST')
    setUrlTemplate(initial?.urlTemplate ?? '')
    setBodyTemplate(initial?.bodyTemplate ?? '')
    setDryRun(initial?.dryRun ?? true)
    setParameters(initial === undefined ? DEFAULT_PARAMS : [...initial.parameters])
    setErrors([])
    setSaving(false)
  }, [initial, open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, open])

  if (!open) return null

  const updateParameter = (index: number, patch: Partial<FormFieldDefinition>) => {
    setParameters(current => current.map((parameter, position) =>
      position === index ? { ...parameter, ...patch } : parameter))
  }

  const removeParameter = (index: number) => {
    setParameters(current => current.filter((_parameter, position) => position !== index))
  }

  const addParameter = () => {
    const key = `param_${parameters.length + 1}`
    setParameters(current => [...current, { key, label: '新参数', type: 'text' }])
  }

  const save = async (): Promise<void> => {
    if (saving) return
    const now = new Date().toISOString()
    let id = initial?.id ?? `tool-${crypto.randomUUID().slice(0, 8)}`
    if (initial === undefined) {
      while (tools.some(tool => tool.id === id)) id = `tool-${crypto.randomUUID().slice(0, 8)}`
    }
    const parsed = normalizeCustomTool({
      id,
      name,
      description,
      icon,
      handler,
      parameters,
      messageTemplate,
      promptTemplate,
      method,
      urlTemplate,
      bodyTemplate,
      dryRun,
      ...(initial?.trade === true ? { trade: true } : {}),
      ...(initial?.builtin === true ? { builtin: true } : {}),
      version: (initial?.version ?? 0) + 1,
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
    })
    if (!parsed.ok) {
      setErrors(parsed.errors)
      return
    }
    if (handler === 'http' && urlTemplate.trim() === '') {
      setErrors(['HTTP 工具需要填写 URL 模板'])
      return
    }
    for (const parameter of parameters) {
      if (parameter.key.trim() === '' || parameter.label.trim() === '') {
        setErrors(['参数需要同时填写标签和键'])
        return
      }
    }
    const uniqueKeys = new Set(parameters.map(parameter => parameter.key.trim()))
    if (uniqueKeys.size !== parameters.length) {
      setErrors(['参数键不能重复'])
      return
    }
    setSaving(true)
    setErrors([])
    try {
      await onSave(parsed.value)
    } catch (error) {
      setErrors([error instanceof Error ? error.message : '保存失败'])
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="tf-inbox-overlay"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="tf-tool-dialog" role="dialog" aria-modal="true" aria-label={initial === undefined ? '新建自定义工具' : '编辑自定义工具'}>
        <header className="tf-inbox__head">
          <div>
            <div className="tf-inbox__eyebrow">Execution tool</div>
            <h2>{initial === undefined ? '新建自定义工具' : '编辑自定义工具'}</h2>
          </div>
          <button type="button" className="tf-icon-button" onClick={onClose} aria-label="关闭工具编辑器">
            <StudioIcon name="close" size={17} />
          </button>
        </header>

        <div className="tf-tool-dialog__body">
          <div className="tf-tool-dialog__left">
            <section className="tf-inspector__section">
              <div className="tf-inspector__section-head"><span>工具身份</span></div>
              <label className="tf-field">
                <span className="tf-field__label">工具名称</span>
                <input
                  className="tf-input"
                  value={name}
                  maxLength={80}
                  placeholder="例如：查询货代报价"
                  onChange={event => setName(event.target.value)}
                />
              </label>
              <label className="tf-field">
                <span className="tf-field__label">说明</span>
                <textarea
                  className="tf-textarea"
                  rows={2}
                  value={description}
                  maxLength={600}
                  placeholder="这个工具做什么、何时使用。"
                  onChange={event => setDescription(event.target.value)}
                />
              </label>
              <div className="tf-tool-row">
                <label className="tf-field">
                  <span className="tf-field__label">图标</span>
                  <span className="tf-tool-icon-select">
                    <span className="tf-tool-icon-preview">
                      <StudioIcon name={icon} size={15} />
                    </span>
                    <select
                      className="tf-select"
                      value={icon}
                      onChange={event => setIcon(event.target.value)}
                    >
                      {TOOL_ICON_OPTIONS.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </span>
                </label>
                <label className="tf-field">
                  <span className="tf-field__label">执行方式</span>
                  <select
                    className="tf-select"
                    value={handler}
                    onChange={event => setHandler(event.target.value as CustomToolHandler)}
                  >
                    {TOOL_HANDLERS.map(option => (
                      <option key={option} value={option}>{TOOL_HANDLER_LABELS[option]}</option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            <section className="tf-inspector__section">
              <div className="tf-inspector__section-head"><span>执行实现</span></div>
              {handler === 'log' && (
                <label className="tf-field">
                  <span className="tf-field__label">日志模板</span>
                  <textarea
                    className="tf-textarea tf-textarea--mono"
                    rows={4}
                    value={messageTemplate}
                    onChange={event => setMessageTemplate(event.target.value)}
                  />
                  <span className="tf-field__help">
                    使用 <code>{'{{参数键}}'}</code> 引用节点输入，例如 {'{{message}}'}。
                  </span>
                </label>
              )}
              {handler === 'http' && (
                <>
                  <div className="tf-tool-row">
                    <label className="tf-field">
                      <span className="tf-field__label">方法</span>
                      <select
                        className="tf-select"
                        value={method}
                        onChange={event => setMethod(event.target.value as CustomToolDefinition['method'])}
                      >
                        {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                    <label className="tf-field">
                      <span className="tf-field__label">试运行</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={dryRun}
                        className={`tf-switch${dryRun ? ' is-on' : ''}`}
                        onClick={() => setDryRun(value => !value)}
                      >
                        <span />
                        <em />
                      </button>
                    </label>
                  </div>
                  <label className="tf-field">
                    <span className="tf-field__label">URL 模板</span>
                    <input
                      className="tf-input tf-input--mono"
                      value={urlTemplate}
                      placeholder="https://internal.example/api/{{id}}"
                      onChange={event => setUrlTemplate(event.target.value)}
                    />
                  </label>
                  <label className="tf-field">
                    <span className="tf-field__label">请求体模板</span>
                    <textarea
                      className="tf-textarea tf-textarea--mono"
                      rows={4}
                      value={bodyTemplate}
                      placeholder={'{"customer":"{{customer}}"}'}
                      onChange={event => setBodyTemplate(event.target.value)}
                    />
                  </label>
                </>
              )}
              {handler === 'agent' && (
                <label className="tf-field">
                  <span className="tf-field__label">Agent 提示词模板</span>
                  <textarea
                    className="tf-textarea tf-textarea--mono"
                    rows={5}
                    value={promptTemplate}
                    placeholder="根据 {{message}} 给出下一步建议。"
                    onChange={event => setPromptTemplate(event.target.value)}
                  />
                  <span className="tf-field__help">运行时会创建 DSH Agent，调用模型和已安装工具；需要审批的调用在自动运行中会被拒绝。</span>
                </label>
              )}
            </section>
          </div>

          <div className="tf-tool-dialog__right">
            <section className="tf-inspector__section">
              <div className="tf-inspector__section-head">
                <span>参数</span>
                <span className="tf-num">{parameters.length}/16</span>
              </div>
              <p className="tf-inspector__note">
                参数会出现在节点配置里，也能在模板中用 <code>{'{{键}}'}</code> 引用。
              </p>
              <div className="tf-tool-params">
                {parameters.map((parameter, index) => (
                  <div className="tf-tool-param" key={index}>
                    <div className="tf-tool-param__top">
                      <input
                        className="tf-input"
                        value={parameter.label}
                        placeholder="显示名"
                        aria-label="参数显示名"
                        onChange={event => updateParameter(index, { label: event.target.value })}
                      />
                      <input
                        className="tf-input tf-input--mono"
                        value={parameter.key}
                        placeholder="key"
                        aria-label="参数键"
                        onChange={event => updateParameter(index, { key: event.target.value })}
                      />
                    </div>
                    <div className="tf-tool-param__bottom">
                      <select
                        className="tf-select"
                        value={parameter.type}
                        aria-label="参数类型"
                        onChange={event => updateParameter(index, { type: event.target.value as FormFieldType })}
                      >
                        {PARAM_TYPES.map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                      <label className="tf-tool-param__required">
                        <input
                          type="checkbox"
                          checked={parameter.required === true}
                          onChange={event => updateParameter(index, { required: event.target.checked })}
                        />
                        必填
                      </label>
                      <button type="button" onClick={() => removeParameter(index)} aria-label="删除参数">
                        <StudioIcon name="close" size={12} />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="tf-add-row"
                  onClick={addParameter}
                  disabled={parameters.length >= 16}
                >
                  <StudioIcon name="plus" size={13} />
                  添加参数
                </button>
              </div>
            </section>

            {errors.length > 0 && (
              <div className="tf-inbox__error" role="alert">
                <StudioIcon name="alert" size={15} />
                <div>
                  <strong>还不能保存</strong>
                  <span>{errors.join('、')}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="tf-inbox__actions">
          <button type="button" className="tf-button" onClick={onClose} disabled={saving}>取消</button>
          <button
            type="button"
            className="tf-button tf-button--primary"
            onClick={() => void save()}
            disabled={saving}
          >
            <StudioIcon name="check" size={14} />
            {saving ? '保存中…' : initial === undefined ? '保存工具' : '保存修改'}
          </button>
        </footer>
      </section>
    </div>
  )
}
