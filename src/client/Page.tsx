import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { emptyPresetMap } from '../shared/presets'
import {
  MAX_IMPORT_BYTES,
  createExportDocument,
  validateExportDocument,
  validateGraph,
} from '../shared/process'
import type { CapabilityBinding, ProcessPresetMap } from '../shared/types'
import { ActionDialog, type DialogAction } from './components/ActionDialog'
import { CreateProcessDialog } from './components/CreateProcessDialog'
import { FocusView } from './components/FocusView'
import { Inspector } from './components/Inspector'
import { MapPanel } from './components/MapPanel'
import {
  OnboardingTour,
  tourWasSeen,
} from './components/OnboardingTour'
import { ProcessCanvas } from './components/ProcessCanvas'
import { ProcessRail } from './components/ProcessRail'
import { SettingsDialog } from './components/SettingsDialog'
import { TopBar } from './components/TopBar'
import { describeFailure } from './data/errors'
import { useRun } from './data/useRun'
import { useWorkbench } from './data/useWorkbench'
import { toProcessEdge, toStepNode } from './editor/graph'
import { useProcessEditor } from './editor/useProcessEditor'
import { openPluginsPage } from './navigation'
import { useTheme } from './theme'
import { useUiSettings } from './ui-settings'
import type { ViewMode } from './view'

type DialogState =
  | { readonly kind: 'unsaved'; readonly nextId: string }
  | { readonly kind: 'publish' }
  | { readonly kind: 'continue' }
  | { readonly kind: 'cancel-run' }
  | { readonly kind: 'missing' }
  | {
      readonly kind: 'message'
      readonly title: string
      readonly message: string
      readonly details?: readonly string[]
    }
  | null

const MISSING_MESSAGE = '之前选中的流程已被删除，请重新选择。'

function fileSlug(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 60)
  return cleaned || 'process'
}

export function WorkbenchPage() {
  const { theme, toggle } = useTheme()
  const ui = useUiSettings()
  const workbench = useWorkbench()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mode, setMode] = useState<ViewMode>('pro')
  const [mapMode, setMapMode] = useState<'closed' | 'split' | 'full'>('closed')
  const [railOpen, setRailOpen] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [dialog, setDialog] = useState<DialogState>(null)
  const [importing, setImporting] = useState(false)
  const [railError, setRailError] = useState<string>()
  const [missingPrompted, setMissingPrompted] = useState(false)
  const [presetBusy, setPresetBusy] = useState(false)
  const [presetError, setPresetError] = useState<string>()
  const tourPrompted = useRef(false)

  const selected = workbench.selected
  const editor = useProcessEditor(selected, workbench)
  const latestRun = selected === undefined
    ? undefined
    : workbench.latestRuns[selected.id]
  const mapLane = selected?.lane ?? { origin: '', destination: '', commodity: '' }
  const runModel = useRun(selected?.id, latestRun)
  const currentRun = runModel.run?.processId === selected?.id
    ? runModel.run
    : undefined
  const save = editor.save
  const dirtyRef = useRef(editor.dirty)
  dirtyRef.current = editor.dirty

  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        if (dialog === null && !workbench.selectedMissing) void save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [save, dialog, workbench.selectedMissing])

  useEffect(() => {
    if (!editor.dirty) return
    const warn = (event: BeforeUnloadEvent): void => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [editor.dirty])

  useEffect(() => {
    if (workbench.selectedMissing) {
      setRailError(MISSING_MESSAGE)
      return
    }
    setMissingPrompted(false)
    setRailError(previous => previous === MISSING_MESSAGE ? undefined : previous)
  }, [workbench.selectedMissing])

  useEffect(() => {
    if (!workbench.selectedMissing || !editor.dirty || missingPrompted) return
    setMissingPrompted(true)
    setDialog({ kind: 'missing' })
  }, [workbench.selectedMissing, editor.dirty, missingPrompted])

  const handleSelect = (id: string): void => {
    setRailOpen(false)
    if (id === selected?.id || editor.saving) return
    setRailError(undefined)
    if (editor.dirty) {
      setDialog({ kind: 'unsaved', nextId: id })
      return
    }
    workbench.select(id)
  }

  const handlePin = async (id: string, pinned: boolean): Promise<void> => {
    setRailError(undefined)
    if (id === editor.meta.processId) {
      await editor.pin(pinned)
      return
    }
    try {
      await workbench.pin(id, pinned)
    } catch (error) {
      setRailError(describeFailure(error))
    }
  }

  const handleCreate = async (input: {
    name: string
    description?: string
  }): Promise<void> => {
    await workbench.create(input)
    setCreating(false)
  }

  const handleStartRun = (): void => {
    if (selected === undefined || selected.published === null) return
    setMode('focus')
    void runModel.start()
  }

  const handleOpenRun = (): void => {
    setMode('focus')
  }

  const handleModeChange = (next: ViewMode): void => {
    setMode(next)
    setRailOpen(false)
    setInspectorOpen(false)
    if (next === 'focus' && mapMode === 'split') setMapMode('closed')
  }

  const handleToggleRail = (): void => {
    setRailOpen(current => !current)
    setInspectorOpen(false)
  }

  const handleToggleInspector = (): void => {
    setInspectorOpen(current => !current)
    setRailOpen(false)
  }

  const handleToggleMap = (): void => {
    if (mode === 'focus') {
      setMapMode(current => current === 'full' ? 'closed' : 'full')
      return
    }
    setMapMode(current =>
      current === 'closed' ? 'split' : current === 'split' ? 'full' : 'closed')
  }

  const handleCloseMap = (): void => setMapMode('closed')

  const handleToggleMapFull = (): void => {
    setMapMode(current => {
      if (mode === 'focus') return current === 'full' ? 'closed' : 'full'
      return current === 'full' ? 'split' : 'full'
    })
  }

  useEffect(() => {
    if (mapMode === 'closed') return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setMapMode('closed')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mapMode])

  useEffect(() => {
    if (tourPrompted.current || workbench.state.status !== 'ready') return
    tourPrompted.current = true
    if (tourWasSeen()) return
    const timer = window.setTimeout(() => setTourOpen(true), 900)
    return () => window.clearTimeout(timer)
  }, [workbench.state.status])

  const handleTogglePresets = async (presets: ProcessPresetMap): Promise<void> => {
    if (selected === undefined) return
    setPresetBusy(true)
    setPresetError(undefined)
    try {
      await workbench.setPresets(selected.id, presets)
    } catch (error) {
      setPresetError(describeFailure(error))
    } finally {
      setPresetBusy(false)
    }
  }

  const handleSetBinding = async (
    stepId: string,
    binding: CapabilityBinding | null,
  ): Promise<void> => {
    if (selected === undefined) throw new Error('当前没有选中的流程')
    await workbench.setBinding(selected.id, stepId, binding)
  }

  const handleOpenPlugins = (packageName?: string): void => {
    if (!openPluginsPage(packageName)) {
      setDialog({
        kind: 'message',
        title: '打开插件页',
        message: '请从左侧打开 Plugins 页面，在已安装或市场标签中查看。',
      })
    }
  }

  const handleImportFile = async (file: File): Promise<void> => {
    if (editor.dirty) {
      setDialog({
        kind: 'message',
        title: '先保存当前流程',
        message: '导入会切换流程，请先保存或放弃当前修改。',
      })
      return
    }
    if (file.size > MAX_IMPORT_BYTES) {
      setDialog({
        kind: 'message',
        title: '导入失败',
        message: '导入文件不能超过 256 KB。',
      })
      return
    }

    setImporting(true)
    try {
      const text = await file.text()
      let value: unknown
      try {
        value = JSON.parse(text) as unknown
      } catch {
        setDialog({
          kind: 'message',
          title: '导入失败',
          message: '文件不是有效的 JSON。',
        })
        return
      }
      const validation = validateExportDocument(value)
      if (!validation.ok) {
        setDialog({
          kind: 'message',
          title: '导入失败',
          message: '导入文件不是本站导出的有效流程。',
          details: validation.errors,
        })
        return
      }
      if (dirtyRef.current) {
        setDialog({
          kind: 'message',
          title: '导入已取消',
          message: '导入过程中流程被修改，请先保存或放弃修改。',
        })
        return
      }
      await workbench.importDocument(validation.value)
    } catch (error) {
      setDialog({
        kind: 'message',
        title: '导入失败',
        message: describeFailure(error),
      })
    } finally {
      setImporting(false)
    }
  }

  const handleExport = (): void => {
    const graph = validateGraph(
      editor.nodes.map(toStepNode),
      editor.edges.map(toProcessEdge),
    )
    if (!graph.ok) {
      setDialog({
        kind: 'message',
        title: '无法导出',
        message: '流程内容不完整，请先修正节点和连线。',
        details: graph.errors,
      })
      return
    }
    if (editor.meta.name.trim() === '') {
      setDialog({
        kind: 'message',
        title: '无法导出',
        message: '流程名称不能为空。',
      })
      return
    }

    const exportDoc = createExportDocument({
      name: editor.meta.name.trim(),
      description: editor.meta.description,
      lane: editor.meta.lane,
      nodes: graph.value.nodes,
      edges: graph.value.edges,
      presets: selected?.presets ?? emptyPresetMap(),
      bindings: selected?.bindings ?? {},
    }, new Date().toISOString())

    const blob = new Blob([JSON.stringify(exportDoc, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `tradeflow-${fileSlug(editor.meta.name)}.json`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const unsavedActions: readonly DialogAction[] = dialog?.kind === 'unsaved'
    ? [
        {
          label: '保存并切换',
          kind: 'primary',
          run: async () => {
            const saved = await editor.save()
            if (!saved) {
              throw new Error(editor.lastNotice()?.message
                ?? '保存没有完成，请关闭对话框查看画布提示。')
            }
            workbench.select(dialog.nextId)
            return true
          },
        },
        {
          label: '放弃修改',
          kind: 'danger',
          run: () => {
            editor.discard()
            workbench.select(dialog.nextId)
          },
        },
        { label: '取消', run: () => undefined },
      ]
    : []

  return (
    <div
      className={`tf-page tf-page--${theme}`}
      style={{ '--tf-font-scale': String(ui.settings.fontScale) } as CSSProperties}
    >
      <TopBar
        mode={mode}
        onModeChange={handleModeChange}
        theme={theme}
        onThemeToggle={toggle}
        connection={workbench.connection}
        selected={selected}
        mapOpen={mapMode !== 'closed'}
        onToggleMap={handleToggleMap}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenTour={() => setTourOpen(true)}
        railOpen={railOpen}
        inspectorOpen={inspectorOpen}
        onToggleRail={handleToggleRail}
        onToggleInspector={handleToggleInspector}
        onCreate={() => setCreating(true)}
        createDisabled={editor.dirty || editor.saving}
      />

      {mode === 'pro' ? (
        <div className={`tf-shell${railOpen ? ' tf-shell--rail-open' : ''}${inspectorOpen ? ' tf-shell--inspector-open' : ''}`}>
          {railOpen || inspectorOpen ? (
            <button
              type="button"
              className="tf-compact-scrim"
              aria-label="关闭侧栏"
              onClick={() => {
                setRailOpen(false)
                setInspectorOpen(false)
              }}
            />
          ) : null}
          <ProcessRail
            state={workbench.state}
            selectedId={selected?.id}
            onSelect={handleSelect}
            onCreate={() => setCreating(true)}
            onRetry={workbench.reload}
            onPin={(id, pinned) => { void handlePin(id, pinned) }}
            onImportFile={file => { void handleImportFile(file) }}
            importing={importing}
            createDisabled={editor.dirty || editor.saving}
            importDisabled={editor.dirty || editor.saving}
            error={railError}
            onClearError={() => setRailError(undefined)}
          />
          <div className={`tf-workspace${mapMode === 'split' ? ' tf-workspace--map' : ''}`}>
            <ProcessCanvas
              state={workbench.state}
              process={selected}
              editor={editor}
              theme={theme}
              run={currentRun}
              latestRun={latestRun}
              onPublish={() => setDialog({ kind: 'publish' })}
              onContinueEditing={() => setDialog({ kind: 'continue' })}
              onPin={() => { void editor.pin(!editor.meta.pinned) }}
              onExport={handleExport}
              onRetry={workbench.reload}
              onRun={handleStartRun}
              onOpenRun={handleOpenRun}
              shortcutsDisabled={dialog !== null || creating}
            />
            {mapMode === 'split' ? (
              <MapPanel
                mode="split"
                theme={theme}
                lane={mapLane}
                onClose={handleCloseMap}
                onToggleFull={handleToggleMapFull}
              />
            ) : null}
          </div>
          <Inspector
            state={workbench.state}
            process={selected}
            editor={editor}
            run={currentRun}
            latestRun={latestRun}
            presetBusy={presetBusy}
            presetError={presetError}
            onTogglePresets={(next) => { void handleTogglePresets(next) }}
            onSetBinding={handleSetBinding}
            onOpenPlugins={handleOpenPlugins}
            onExport={handleExport}
            onOpenRun={handleOpenRun}
            onStartRun={handleStartRun}
          />
        </div>
      ) : (
        <FocusView
          state={workbench.state}
          selected={selected}
          run={currentRun}
          latestRun={latestRun}
          history={runModel.history}
          loading={runModel.loading}
          error={runModel.error}
          connection={runModel.connection}
          pendingAction={runModel.pendingAction}
          dirty={editor.dirty}
          presetBusy={presetBusy}
          presetError={presetError}
          onTogglePresets={(next) => { void handleTogglePresets(next) }}
          onAddRecord={runModel.addRecord}
          onRetry={workbench.reload}
          onRefreshRun={runModel.refresh}
          onStart={handleStartRun}
          onPause={() => { void runModel.pause() }}
          onResume={() => { void runModel.resume() }}
          onCancel={() => setDialog({ kind: 'cancel-run' })}
          onSubmitInput={runModel.submitInput}
          onSelectRun={runModel.selectRun}
          onOpenPro={() => setMode('pro')}
        />
      )}

      {mapMode === 'full' ? (
        <MapPanel
          mode="full"
          theme={theme}
          lane={mapLane}
          onClose={handleCloseMap}
          onToggleFull={handleToggleMapFull}
        />
      ) : null}

      {tourOpen ? (
        <OnboardingTour onClose={() => setTourOpen(false)} />
      ) : null}

      {settingsOpen ? (
        <SettingsDialog
          fontScale={ui.settings.fontScale}
          onChange={ui.setFontScale}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}

      {creating ? (
        <CreateProcessDialog
          onCancel={() => setCreating(false)}
          onSubmit={handleCreate}
        />
      ) : null}

      {dialog?.kind === 'unsaved' ? (
        <ActionDialog
          title="有未保存的修改"
          message="切换流程会丢掉这些修改。要先保存吗？"
          actions={unsavedActions}
          onCancel={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === 'publish' ? (
        <ActionDialog
          title={`发布 v${editor.meta.version}`}
          message="发布后画布只读，运行会使用这个快照。之后仍可继续编辑生成新草稿。"
          actions={[
            { label: '取消', run: () => undefined },
            {
              label: '发布',
              kind: 'primary',
              run: async () => {
                const ok = await editor.publish()
                if (!ok) {
                  throw new Error(editor.lastNotice()?.message
                    ?? '发布没有完成，请关闭对话框查看画布提示。')
                }
                return true
              },
            },
          ]}
          onCancel={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === 'continue' ? (
        <ActionDialog
          title={`继续编辑 v${editor.meta.version}`}
          message={`会创建 v${editor.meta.version + 1} 草稿，已发布的 v${editor.meta.publishedVersion ?? editor.meta.version} 快照保留。`}
          actions={[
            { label: '取消', run: () => undefined },
            {
              label: '继续编辑',
              kind: 'primary',
              run: async () => {
                const ok = await editor.continueEditing()
                if (!ok) {
                  throw new Error(editor.lastNotice()?.message
                    ?? '继续编辑没有完成，请关闭对话框查看画布提示。')
                }
                return true
              },
            },
          ]}
          onCancel={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === 'cancel-run' ? (
        <ActionDialog
          title="取消这次运行"
          message="取消后，未完成的步骤会标记为已跳过，不能继续。之后可以重新开始一次运行。"
          actions={[
            { label: '保留运行', run: () => undefined },
            {
              label: '取消运行',
              kind: 'danger',
              run: async () => {
                await runModel.cancel()
                return true
              },
            },
          ]}
          onCancel={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === 'missing' ? (
        <ActionDialog
          title="流程已被删除"
          message="当前流程已在其他窗口被删除，不能再保存。你的未保存修改仍在本页，可以先导出本地副本。"
          actions={[
            {
              label: '导出本地副本',
              kind: 'primary',
              run: () => {
                handleExport()
                return false
              },
            },
            {
              label: '放弃修改',
              kind: 'danger',
              run: () => {
                editor.clear()
              },
            },
            { label: '关闭', run: () => undefined },
          ]}
          onCancel={() => setDialog(null)}
        />
      ) : null}

      {dialog?.kind === 'message' ? (
        <ActionDialog
          title={dialog.title}
          message={dialog.message}
          details={dialog.details}
          actions={[{ label: '知道了', kind: 'primary', run: () => undefined }]}
          onCancel={() => setDialog(null)}
        />
      ) : null}
    </div>
  )
}
