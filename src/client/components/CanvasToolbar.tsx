import type { RunStatus } from '../../shared/types'
import type { ProcessEditor } from '../editor/useProcessEditor'
import { STEP_KINDS } from '../step-kinds'

interface CanvasToolbarProps {
  editor: ProcessEditor
  runStatus?: RunStatus
  hasPublished: boolean
  onPublish: () => void
  onContinueEditing: () => void
  onPin: () => void
  onRun: () => void
  onOpenRun: () => void
}

function isActive(status: RunStatus | undefined): boolean {
  return status !== undefined
    && status !== 'completed'
    && status !== 'failed'
    && status !== 'cancelled'
}

export function CanvasToolbar({
  editor,
  runStatus,
  hasPublished,
  onPublish,
  onContinueEditing,
  onPin,
  onRun,
  onOpenRun,
}: CanvasToolbarProps) {
  const { meta, editable, locked, dirty, saving } = editor
  const hasSelection = meta.selectedNodeId !== null || meta.selectedEdgeId !== null
  const publishReason = dirty
    ? '请先保存草稿'
    : editor.nodes.length === 0
      ? '至少添加一个步骤'
      : '发布这个版本'

  return (
    <div className="tf-editor-bar" data-tour="canvas-actions">
      {editable ? (
        <div className="tf-editor-bar__group" aria-label="添加步骤">
          {STEP_KINDS.map(item => (
            <button
              key={item.kind}
              type="button"
              className="tf-kind-button"
              data-kind={item.kind}
              onClick={() => editor.addNode(item.kind)}
              disabled={saving}
            >
              <i aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
      ) : (
        <span className="tf-editor-bar__status">
          {locked ? `已发布 v${meta.version} · 只读` : '只读'}
        </span>
      )}

      {editable && hasSelection ? (
        <button
          type="button"
          className="tf-button tf-button--small tf-button--danger"
          onClick={editor.deleteSelection}
          disabled={saving}
        >
          删除所选
        </button>
      ) : null}

      <div className="tf-editor-bar__actions">
        <span
          className={`tf-editor-bar__status${dirty ? ' tf-editor-bar__status--dirty' : ''}`}
          data-state={saving ? 'saving' : dirty ? 'dirty' : 'saved'}
          aria-live="polite"
        >
          {saving ? '保存中…' : dirty ? '未保存' : `已保存 r${meta.baseRevision}`}
        </span>

        {runStatus !== undefined ? (
          <>
            <button
              type="button"
              className={`tf-button tf-button--small${isActive(runStatus) ? ' tf-button--primary' : ''}`}
              onClick={onOpenRun}
              disabled={saving}
            >
              查看运行
            </button>
            {isActive(runStatus) ? null : (
              <button
                type="button"
                className="tf-button tf-button--small tf-button--primary"
                onClick={onRun}
                disabled={!hasPublished || saving}
                title="使用已发布快照开始新一次运行"
              >
                重新运行
              </button>
            )}
          </>
        ) : (
          <button
            type="button"
            className="tf-button tf-button--small"
            onClick={onRun}
            disabled={!hasPublished || saving}
            title={hasPublished ? '使用已发布快照开始模拟运行' : '先发布流程，才能运行'}
          >
            运行
          </button>
        )}

        {locked ? (
          <button
            type="button"
            className="tf-button tf-button--small tf-button--primary"
            onClick={onContinueEditing}
            disabled={saving}
          >
            继续编辑
          </button>
        ) : (
          <>
            <button
              type="button"
              className="tf-button tf-button--small"
              onClick={() => void editor.save()}
              disabled={!dirty || saving}
            >
              保存
            </button>
            <button
              type="button"
              className="tf-button tf-button--small tf-button--primary"
              onClick={onPublish}
              disabled={dirty || saving || editor.nodes.length === 0}
              title={publishReason}
            >
              发布
            </button>
          </>
        )}

        <button
          type="button"
          className="tf-button tf-button--small tf-button--ghost"
          onClick={onPin}
          disabled={saving}
          title={meta.pinned ? '取消置顶' : '置顶流程'}
        >
          {meta.pinned ? '取消置顶' : '置顶'}
        </button>
      </div>
    </div>
  )
}
