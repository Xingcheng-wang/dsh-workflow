import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { ReactFlowProvider, type Connection } from '@xyflow/react'
import {
  branchPortId,
  createNode,
  findNodeType,
  layoutNodesStructured,
  nodeTypeOf,
} from '../shared/studio-registry'
import { createToolNode } from '../shared/studio-tools'
import {
  isTerminalRun,
  parseBranches,
  type CustomToolDefinition,
  type StudioEdge,
  type StudioNode,
  type StudioNodePosition,
  type StudioRun,
  type StudioRunSummary,
  type StudioTaskDecision,
  type StudioTaskInboxItem,
  type StudioWorkflow,
  type WorkflowConfigEntry,
} from '../shared/studio'
import { STUDIO_ACCOUNT_DEMO_ID, type StudioAccountSession } from '../shared/studio-account'
import type { StudioModelCatalog } from '../shared/studio-agent'
import { validateRunnableGraph } from '../shared/studio-validate'
import {
  cancelStudioRun,
  changeStudioAccountPassword,
  createStudioWorkflow,
  decideStudioTask,
  deleteStudioAccount,
  deleteStudioWorkflow,
  fetchStudioAccount,
  fetchStudioBootstrap,
  fetchStudioModels,
  fetchStudioRun,
  fetchStudioRuns,
  fetchStudioTasks,
  loginStudioAccount,
  logoutStudioAccount,
  publishStudioWorkflow,
  receiveStudioWait,
  registerStudioAccount,
  saveStudioAccountTool,
  saveStudioWorkflow,
  startStudioRun,
  StudioApiError,
} from './data/studio-api'
import { useTheme } from './theme'
import { useUiSettings } from './ui-settings'
import { SettingsDialog } from './components/SettingsDialog'
import { StudioCanvas } from './components/studio/StudioCanvas'
import { StudioIcon } from './components/studio/StudioIcon'
import { StudioInspector } from './components/studio/StudioInspector'
import { StudioRail } from './components/studio/StudioRail'
import { NodePalette } from './components/studio/NodePalette'
import { RunDrawer } from './components/studio/RunDrawer'
import { RunProgress } from './components/studio/RunProgress'
import { TaskInbox } from './components/studio/TaskInbox'
import { ToolEditorDialog } from './components/studio/ToolEditorDialog'

interface Toast {
  readonly id: number
  readonly message: string
  readonly level: 'info' | 'warn' | 'error'
}

const RUN_STATUS_LABEL: Record<string, string> = {
  running: '运行中',
  'awaiting-human': '等待人工',
  'awaiting-event': '等待事件',
  completed: '已完成',
  failed: '失败',
  cancelled: '已取消',
}

function accountInitial(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '游'
}

function pickRunForWorkflow(
  runs: readonly StudioRunSummary[],
  workflowId: string,
): StudioRunSummary | undefined {
  return runs.find(run => run.workflowId === workflowId && !isTerminalRun(run.status))
    ?? runs.find(run => run.workflowId === workflowId)
}

function serializeWorkflow(workflow: StudioWorkflow): string {
  return JSON.stringify({
    name: workflow.name,
    description: workflow.description,
    nodes: workflow.nodes,
    edges: workflow.edges,
    tools: workflow.tools,
    config: workflow.config,
  })
}

export function StudioPage() {
  const { theme, toggle } = useTheme()
  const ui = useUiSettings()
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [loadError, setLoadError] = useState<string>()
  const [account, setAccount] = useState<StudioAccountSession>()
  const [modelCatalog, setModelCatalog] = useState<StudioModelCatalog>()
  const [workflows, setWorkflows] = useState<StudioWorkflow[]>([])
  const [selectedId, setSelectedId] = useState<string>()
  const [workflow, setWorkflow] = useState<StudioWorkflow>()
  const workflowRef = useRef<StudioWorkflow | undefined>(undefined)
  const [dirty, setDirty] = useState(false)
  const dirtyRef = useRef(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string>()
  const saveChain = useRef<Promise<unknown>>(Promise.resolve())
  const [selectedNodeId, setSelectedNodeId] = useState<string>()
  const [flowPanelOpen, setFlowPanelOpen] = useState(false)
  const [layoutNonce, setLayoutNonce] = useState(0)
  const [focusNode, setFocusNode] = useState<{ id: string; nonce: number }>()
  const [runs, setRuns] = useState<StudioRunSummary[]>([])
  const [tasks, setTasks] = useState<StudioTaskInboxItem[]>([])
  const [runId, setRunId] = useState<string>()
  const [run, setRun] = useState<StudioRun>()
  const [runOpen, setRunOpen] = useState(false)
  const [inboxOpen, setInboxOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toolEditorOpen, setToolEditorOpen] = useState(false)
  const [editingTool, setEditingTool] = useState<CustomToolDefinition>()
  const [starting, setStarting] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [railBusy, setRailBusy] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastSeq = useRef(0)
  const knownTaskIds = useRef<Set<string> | undefined>(undefined)

  const toast = useCallback((message: string, level: Toast['level'] = 'info') => {
    const id = ++toastSeq.current
    setToasts(current => [...current, { id, message, level }])
    window.setTimeout(() => {
      setToasts(current => current.filter(entry => entry.id !== id))
    }, 3_800)
  }, [])

  const updateRailWorkflow = useCallback((next: StudioWorkflow) => {
    setWorkflows(current => current.map(entry => entry.id === next.id ? next : entry))
  }, [])

  const applyAccountSession = useCallback(async (
    next: StudioAccountSession,
    reloadWorkflows: boolean,
  ) => {
    setAccount(next)
    setToolEditorOpen(false)
    setEditingTool(undefined)
    if (!reloadWorkflows) return
    setRailBusy(true)
    try {
      const data = await fetchStudioBootstrap()
      setWorkflows([...data.workflows])
      setRuns([...data.runs])
      knownTaskIds.current = new Set(data.tasks.map(task => task.id))
      setTasks([...data.tasks])
      const first = data.workflows[0]
      setSelectedId(first?.id)
      setWorkflow(first)
      workflowRef.current = first
      setSelectedNodeId(undefined)
      setFlowPanelOpen(false)
      setInboxOpen(false)
      setRunOpen(false)
      setRun(undefined)
      setRunId(first === undefined ? undefined : pickRunForWorkflow(data.runs, first.id)?.id)
      dirtyRef.current = false
      setDirty(false)
      setSaveError(undefined)
    } finally {
      setRailBusy(false)
    }
  }, [])

  const setWorkflowLocal = useCallback((
    next: StudioWorkflow,
    markDirty = true,
    syncRail = true,
  ) => {
    workflowRef.current = next
    setWorkflow(next)
    if (syncRail) updateRailWorkflow(next)
    if (markDirty && !dirtyRef.current) {
      dirtyRef.current = true
      setDirty(true)
    }
  }, [updateRailWorkflow])

  const syncTasks = useCallback((next: StudioTaskInboxItem[], notify: boolean) => {
    const known = knownTaskIds.current
    if (notify && known !== undefined) {
      const fresh = next.filter(task => !known.has(task.id))
      if (fresh.length > 0) {
        const first = fresh[0] as StudioTaskInboxItem
        toast(`新的${first.mode === 'approval' ? '审批' : '人工任务'}：${first.nodeTitle}`, 'warn')
      }
    }
    knownTaskIds.current = new Set(next.map(task => task.id))
    setTasks(next)
  }, [toast])

  const refreshRunsTasks = useCallback(async (notify = false) => {
    try {
      const [nextRuns, nextTasks] = await Promise.all([fetchStudioRuns(), fetchStudioTasks()])
      setRuns(nextRuns)
      syncTasks(nextTasks, notify)
    } catch {
      // Polling failures are transient; the visible state stays usable.
    }
  }, [syncTasks])

  const load = useCallback(async () => {
    setStatus('loading')
    setLoadError(undefined)
    try {
      const [data, accountData, catalog] = await Promise.all([
        fetchStudioBootstrap(),
        fetchStudioAccount(),
        fetchStudioModels().catch(() => undefined),
      ])
      setAccount(accountData)
      setModelCatalog(catalog)
      setWorkflows([...data.workflows])
      setRuns([...data.runs])
      knownTaskIds.current = new Set(data.tasks.map(task => task.id))
      setTasks([...data.tasks])
      const first = data.workflows[0]
      if (first !== undefined) {
        setSelectedId(first.id)
        setWorkflow(first)
        workflowRef.current = first
        setRunId(pickRunForWorkflow(data.runs, first.id)?.id)
      }
      setStatus('ready')
    } catch (error) {
      setStatus('error')
      setLoadError(error instanceof Error ? error.message : '加载失败')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (status !== 'ready') return
    const timer = window.setInterval(() => {
      void refreshRunsTasks(true)
    }, 2_500)
    return () => window.clearInterval(timer)
  }, [refreshRunsTasks, status])

  useEffect(() => {
    if (runId === undefined) {
      setRun(undefined)
      return
    }
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const tick = async () => {
      try {
        const next = await fetchStudioRun(runId)
        if (cancelled) return
        setRun(next)
        if (isTerminalRun(next.status)) {
          void refreshRunsTasks()
          return
        }
      } catch {
        if (!cancelled) setRun(undefined)
      }
      if (!cancelled) timer = setTimeout(() => void tick(), 1_000)
    }
    void tick()
    return () => {
      cancelled = true
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [refreshRunsTasks, runId])

  const saveNow = useCallback((): Promise<StudioWorkflow | undefined> => {
    const operation = saveChain.current.then(async () => {
      const current = workflowRef.current
      if (current === undefined || !dirtyRef.current) return current
      const snapshot = serializeWorkflow(current)
      setSaving(true)
      setSaveError(undefined)
      try {
        const saved = await saveStudioWorkflow(current.id, {
          revision: current.revision,
          name: current.name,
          description: current.description,
          nodes: current.nodes,
          edges: current.edges,
          tools: current.tools,
          config: current.config,
        })
        const latest = workflowRef.current
        if (latest !== undefined && serializeWorkflow(latest) === snapshot) {
          workflowRef.current = saved
          setWorkflow(saved)
          updateRailWorkflow(saved)
          dirtyRef.current = false
          setDirty(false)
        } else if (latest !== undefined) {
          const merged: StudioWorkflow = {
            ...latest,
            revision: saved.revision,
            version: saved.version,
            status: saved.status,
            publishedVersion: saved.publishedVersion,
            publishedAt: saved.publishedAt,
            updatedAt: saved.updatedAt,
          }
          workflowRef.current = merged
          setWorkflow(merged)
          updateRailWorkflow(merged)
        }
        return saved
      } catch (error) {
        if (error instanceof StudioApiError && error.status === 409 && error.current !== undefined) {
          setSaveError('保存冲突：流程已被其他页面修改')
          toast('保存冲突，请刷新后再编辑', 'error')
        } else {
          const message = error instanceof Error ? error.message : '保存失败'
          setSaveError(message)
          toast(message, 'error')
        }
        throw error
      } finally {
        setSaving(false)
      }
    })
    saveChain.current = operation.then(() => undefined, () => undefined)
    return operation as Promise<StudioWorkflow | undefined>
  }, [toast, updateRailWorkflow])

  useEffect(() => {
    if (!dirty || workflow === undefined) return
    const timer = window.setTimeout(() => {
      void saveNow().catch(() => undefined)
    }, 900)
    return () => window.clearTimeout(timer)
  }, [dirty, saveNow, workflow])

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent): void => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const ensureSaved = useCallback(async (): Promise<boolean> => {
    for (let attempt = 0; attempt < 3 && dirtyRef.current; attempt += 1) {
      try {
        await saveNow()
      } catch {
        return false
      }
    }
    return !dirtyRef.current
  }, [saveNow])

  const selectWorkflow = useCallback(async (id: string) => {
    if (id === selectedId) return
    setRailBusy(true)
    try {
      if (!(await ensureSaved())) return
      const next = workflows.find(entry => entry.id === id)
      if (next === undefined) return
      setSelectedId(id)
      setWorkflow(next)
      workflowRef.current = next
      setSelectedNodeId(undefined)
      setFlowPanelOpen(false)
      dirtyRef.current = false
      setDirty(false)
      setRunOpen(false)
      setRunId(pickRunForWorkflow(runs, id)?.id)
    } finally {
      setRailBusy(false)
    }
  }, [ensureSaved, runs, selectedId, workflows])

  const createWorkflow = useCallback(async (name: string) => {
    setRailBusy(true)
    try {
      if (!(await ensureSaved())) return
      const created = await createStudioWorkflow(name)
      setWorkflows(current => [created, ...current])
      setSelectedId(created.id)
      setWorkflow(created)
      workflowRef.current = created
      setSelectedNodeId(undefined)
      setFlowPanelOpen(false)
      dirtyRef.current = false
      setDirty(false)
      setRunId(undefined)
      setRunOpen(false)
      toast('流程已创建')
    } catch (error) {
      toast(error instanceof Error ? error.message : '创建失败', 'error')
      throw error
    } finally {
      setRailBusy(false)
    }
  }, [ensureSaved, toast])

  const removeWorkflow = useCallback(async () => {
    const current = workflowRef.current
    if (current === undefined) return
    setRailBusy(true)
    try {
      await deleteStudioWorkflow(current.id)
      const remaining = workflows.filter(entry => entry.id !== current.id)
      setWorkflows(remaining)
      const next = remaining[0]
      setSelectedId(next?.id)
      setWorkflow(next)
      workflowRef.current = next
      setSelectedNodeId(undefined)
      setFlowPanelOpen(false)
      dirtyRef.current = false
      setDirty(false)
      setRunId(next === undefined ? undefined : pickRunForWorkflow(runs, next.id)?.id)
      setRunOpen(false)
      toast('流程已删除')
    } catch (error) {
      toast(error instanceof Error ? error.message : '删除失败', 'error')
    } finally {
      setRailBusy(false)
    }
  }, [runs, toast, workflows])

  const updateNode = useCallback((patch: {
    title?: string
    description?: string
    fields?: Record<string, unknown>
  }) => {
    const current = workflowRef.current
    if (current === undefined || selectedNodeId === undefined) return
    let changed = false
    const nodes = current.nodes.map(node => {
      if (node.id !== selectedNodeId) return node
      changed = true
      return {
        ...node,
        ...(patch.title === undefined ? {} : { title: patch.title }),
        ...(patch.description === undefined ? {} : { description: patch.description }),
        ...(patch.fields === undefined ? {} : { fields: patch.fields }),
      }
    })
    if (!changed) return
    let edges = current.edges
    const nextNode = nodes.find(node => node.id === selectedNodeId)
    if (nextNode !== undefined && nodeTypeOf(nextNode)?.id === 'control.exclusive') {
      const ports = new Set(parseBranches(nextNode.fields.branches).map(branch => branchPortId(branch.id)))
      edges = edges.filter(edge =>
        edge.from !== nextNode.id
        || !edge.fromPort.startsWith('branch:')
        || ports.has(edge.fromPort))
    }
    setWorkflowLocal({ ...current, nodes, edges })
  }, [selectedNodeId, setWorkflowLocal])

  const updateWorkflowMeta = useCallback((patch: { name?: string; description?: string }) => {
    const current = workflowRef.current
    if (current === undefined) return
    setWorkflowLocal({ ...current, ...patch })
  }, [setWorkflowLocal])

  const updateWorkflowConfig = useCallback((config: readonly WorkflowConfigEntry[]) => {
    const current = workflowRef.current
    if (current === undefined) return
    setWorkflowLocal({ ...current, config })
  }, [setWorkflowLocal])

  const addNode = useCallback((typeId: string, position: StudioNodePosition) => {
    const current = workflowRef.current
    if (current === undefined) return
    let node: StudioNode
    if (typeId.startsWith('tool.')) {
      const tool = account?.tools.find(entry => `tool.${entry.id}` === typeId)
      if (tool === undefined) {
        toast('这项工具不在当前账户的工具库中，请重新创建或切换账户', 'warn')
        return
      }
      let toolNodeId = `n-${crypto.randomUUID().slice(0, 8)}`
      while (current.nodes.some(entry => entry.id === toolNodeId)) {
        toolNodeId = `n-${crypto.randomUUID().slice(0, 8)}`
      }
      node = createToolNode(tool, toolNodeId, position)
    } else {
      const type = findNodeType(typeId)
      if (type === undefined) return
      if (type.trade === true && account?.account.id !== STUDIO_ACCOUNT_DEMO_ID) {
        toast('外贸节点只在 K 账户显示', 'warn')
        return
      }
      if (type.available === false) {
        toast(`${type.label} 将在下一阶段开放`, 'warn')
        return
      }
      if (type.category === 'source'
        && current.nodes.some(entry => nodeTypeOf(entry)?.category === 'source')) {
        toast('一个流程只能有一个信源节点', 'warn')
        return
      }
      let id = `n-${crypto.randomUUID().slice(0, 8)}`
      while (current.nodes.some(entry => entry.id === id)) {
        id = `n-${crypto.randomUUID().slice(0, 8)}`
      }
      node = createNode(typeId, id, position)
    }
    setWorkflowLocal({ ...current, nodes: [...current.nodes, node] })
    setSelectedNodeId(node.id)
    setFocusNode({ id: node.id, nonce: Date.now() })
  }, [account, setWorkflowLocal, toast])

  const addNodeAtCenter = useCallback((typeId: string) => {
    const current = workflowRef.current
    if (current === undefined) return
    const rightmost = current.nodes.reduce<StudioNode | undefined>((selected, node) =>
      selected === undefined || node.position.x > selected.position.x ? node : selected, undefined)
    addNode(typeId, rightmost === undefined
      ? { x: 100, y: 200 }
      : { x: rightmost.position.x + 280, y: rightmost.position.y })
  }, [addNode])

  const moveNode = useCallback((id: string, position: StudioNodePosition) => {
    const current = workflowRef.current
    if (current === undefined) return
    const nodes = current.nodes.map(node => node.id === id ? { ...node, position } : node)
    setWorkflowLocal({ ...current, nodes }, false, false)
  }, [setWorkflowLocal])

  const commitMove = useCallback(() => {
    const current = workflowRef.current
    if (current === undefined) return
    updateRailWorkflow(current)
    if (!dirtyRef.current) {
      dirtyRef.current = true
      setDirty(true)
    }
  }, [updateRailWorkflow])

  const autoLayout = useCallback(() => {
    const current = workflowRef.current
    if (current === undefined) return
    setWorkflowLocal({
      ...current,
      nodes: layoutNodesStructured(current.nodes, current.edges),
    })
    setLayoutNonce(value => value + 1)
    toast('已按流程结构重新排布')
  }, [setWorkflowLocal, toast])

  const saveCustomTool = useCallback(async (tool: CustomToolDefinition) => {
    if (account === undefined) throw new Error('账户尚未加载')
    const saved = await saveStudioAccountTool(account.account.id, tool)
    setAccount(current => {
      if (current === undefined) return current
      const index = current.tools.findIndex(entry => entry.id === saved.id)
      const tools = index < 0
        ? [...current.tools, saved]
        : current.tools.map((entry, position) => position === index ? saved : entry)
      const accounts = current.accounts.map(entry => entry.id === current.account.id
        ? { ...entry, toolCount: tools.length }
        : entry)
      const currentSummary = accounts.find(entry => entry.id === current.account.id)
        ?? { ...current.account, toolCount: tools.length }
      return { ...current, account: currentSummary, accounts, tools }
    })
    const current = workflowRef.current
    if (current !== undefined) {
      const nodes = current.nodes.map(node => node.tool?.id === saved.id
        ? {
            ...node,
            typeId: `tool.${saved.id}`,
            tool: saved,
            title: node.title === node.tool.name ? saved.name : node.title,
          }
        : node)
      if (nodes.some((node, index) => node !== current.nodes[index])) {
        setWorkflowLocal({ ...current, nodes })
      }
    }
    setToolEditorOpen(false)
    setEditingTool(undefined)
    toast(`工具「${saved.name}」已保存到「${account.account.name}」`)
  }, [account, setWorkflowLocal, toast])

  const requireSavedBeforeSwitch = useCallback(async (): Promise<void> => {
    if (!(await ensureSaved())) {
      throw new Error('当前流程还有未保存的修改，请先处理保存错误')
    }
  }, [ensureSaved])

  const loginAccount = useCallback(async (name: string, password: string) => {
    await requireSavedBeforeSwitch()
    const next = await loginStudioAccount(name, password)
    await applyAccountSession(next, true)
    toast(`已切换到「${next.account.name}」，流程与工具库已切换`)
  }, [applyAccountSession, requireSavedBeforeSwitch, toast])

  const registerAccount = useCallback(async (name: string, password: string) => {
    await requireSavedBeforeSwitch()
    const next = await registerStudioAccount(name, password)
    await applyAccountSession(next, true)
    toast(`账户「${next.account.name}」已创建，快创建第一个流程`)
  }, [applyAccountSession, requireSavedBeforeSwitch, toast])

  const logoutAccount = useCallback(async () => {
    await requireSavedBeforeSwitch()
    const next = await logoutStudioAccount()
    await applyAccountSession(next, true)
    toast('已退出到游客，只显示教学流程')
  }, [applyAccountSession, requireSavedBeforeSwitch, toast])

  const changeAccountPassword = useCallback(async (
    currentPassword: string,
    newPassword: string,
  ) => {
    if (account === undefined) throw new Error('账户尚未加载')
    const next = await changeStudioAccountPassword(
      account.account.id,
      currentPassword,
      newPassword,
    )
    await applyAccountSession(next, false)
    toast('账户密码已更新')
  }, [account, applyAccountSession, toast])

  const deleteCurrentAccount = useCallback(async (password: string) => {
    if (account === undefined) throw new Error('账户尚未加载')
    await requireSavedBeforeSwitch()
    const next = await deleteStudioAccount(account.account.id, password)
    await applyAccountSession(next, true)
    toast('账户已注销，当前为游客')
  }, [account, applyAccountSession, requireSavedBeforeSwitch, toast])

  const deleteNode = useCallback((id: string) => {
    const current = workflowRef.current
    if (current === undefined) return
    setWorkflowLocal({
      ...current,
      nodes: current.nodes.filter(node => node.id !== id),
      edges: current.edges.filter(edge => edge.from !== id && edge.to !== id),
    })
    setSelectedNodeId(undefined)
    toast('节点已删除')
  }, [setWorkflowLocal, toast])

  const deleteEdge = useCallback((id: string) => {
    const current = workflowRef.current
    if (current === undefined) return
    setWorkflowLocal({ ...current, edges: current.edges.filter(edge => edge.id !== id) })
  }, [setWorkflowLocal])

  const connect = useCallback((connection: Connection) => {
    const current = workflowRef.current
    if (current === undefined) return
    if (connection.source === null || connection.target === null) return
    let id = `e-${crypto.randomUUID().slice(0, 8)}`
    while (current.edges.some(edge => edge.id === id)) id = `e-${crypto.randomUUID().slice(0, 8)}`
    const edge: StudioEdge = {
      id,
      from: connection.source,
      to: connection.target,
      fromPort: connection.sourceHandle ?? 'out',
    }
    setWorkflowLocal({ ...current, edges: [...current.edges, edge] })
  }, [setWorkflowLocal])

  const renameNode = useCallback((id: string, title: string) => {
    const current = workflowRef.current
    if (current === undefined) return
    setWorkflowLocal({
      ...current,
      nodes: current.nodes.map(node => node.id === id ? { ...node, title } : node),
    })
  }, [setWorkflowLocal])

  const runWorkflow = useCallback(async () => {
    if (starting) return
    const current = workflowRef.current
    if (current === undefined) return
    setStarting(true)
    try {
      if (!(await ensureSaved())) return
      const next = await startStudioRun(current.id)
      setRunId(next.id)
      setRun(next)
      setRunOpen(true)
      await refreshRunsTasks()
      toast('流程已启动')
    } catch (error) {
      toast(error instanceof Error ? error.message : '启动失败', 'error')
    } finally {
      setStarting(false)
    }
  }, [ensureSaved, refreshRunsTasks, starting, toast])

  const cancelRun = useCallback(async () => {
    const active = runs.find(entry => entry.workflowId === selectedId && !isTerminalRun(entry.status))
    if (active === undefined) return
    try {
      const next = await cancelStudioRun(active.id)
      setRun(next)
      await refreshRunsTasks()
      toast('运行已取消', 'warn')
    } catch (error) {
      toast(error instanceof Error ? error.message : '取消失败', 'error')
    }
  }, [refreshRunsTasks, runs, selectedId, toast])

  const publish = useCallback(async () => {
    if (publishing) return
    const current = workflowRef.current
    if (current === undefined) return
    setPublishing(true)
    try {
      if (!(await ensureSaved())) return
      const latest = workflowRef.current
      if (latest === undefined) return
      const published = await publishStudioWorkflow(latest.id, latest.revision)
      workflowRef.current = published
      setWorkflow(published)
      updateRailWorkflow(published)
      dirtyRef.current = false
      setDirty(false)
      toast(`已发布 v${published.publishedVersion ?? published.version}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : '发布失败'
      const details = error instanceof StudioApiError ? error.details : undefined
      toast(details !== undefined && details.length > 0 ? `${message}：${details[0]}` : message, 'error')
    } finally {
      setPublishing(false)
    }
  }, [ensureSaved, publishing, toast, updateRailWorkflow])

  const decideTask = useCallback(async (
    task: StudioTaskInboxItem,
    decision: StudioTaskDecision,
    values: Record<string, unknown>,
    note: string,
  ) => {
    await decideStudioTask(task.runId, task.id, decision, values, note)
    toast('任务已提交')
    await refreshRunsTasks()
    if (task.runId === runId) {
      try {
        setRun(await fetchStudioRun(task.runId))
      } catch {
        // The polling loop will catch up.
      }
    }
  }, [refreshRunsTasks, runId, toast])

  const receiveWait = useCallback(async (nodeId: string, payload: Record<string, unknown>) => {
    if (runId === undefined) return
    await receiveStudioWait(runId, nodeId, payload)
    setRun(await fetchStudioRun(runId))
    await refreshRunsTasks()
    toast('事件已送达')
  }, [refreshRunsTasks, runId, toast])

  const selectNode = useCallback((id: string | undefined) => {
    setSelectedNodeId(id)
    setFlowPanelOpen(false)
  }, [])
  const inspectorOpen = selectedNodeId !== undefined || flowPanelOpen
  const selectedNode = workflow?.nodes.find(node => node.id === selectedNodeId)
  const validation = useMemo(() => workflow === undefined
    ? { ok: false, errors: ['没有选中流程'] }
    : validateRunnableGraph(workflow.nodes, workflow.edges), [workflow])
  const workflowRuns = useMemo(
    () => runs.filter(entry => entry.workflowId === selectedId),
    [runs, selectedId],
  )
  const activeRun = workflowRuns.find(entry => !isTerminalRun(entry.status))
  const latestRun = workflowRuns[0]
  const headerRun = activeRun ?? latestRun
  const currentRun = run !== undefined && run.workflowId === selectedId ? run : undefined

  useEffect(() => {
    if (workflow === undefined || selectedNodeId === undefined) return
    if (!workflow.nodes.some(node => node.id === selectedNodeId)) setSelectedNodeId(undefined)
  }, [selectedNodeId, workflow])

  if (status === 'loading') {
    return (
      <div className={`tf-page tf-studio${theme === 'dark' ? ' tf-page--dark' : ''}`} style={{ '--tf-font-scale': ui.settings.fontScale } as CSSProperties}>
        <div className="tf-studio-boot">
          <div className="tf-studio-boot__mark">TF</div>
          <div>
            <strong>正在打开流程工作台</strong>
            <span>读取本地流程与运行状态…</span>
          </div>
          <span className="tf-studio-boot__bar" />
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={`tf-page tf-studio${theme === 'dark' ? ' tf-page--dark' : ''}`} style={{ '--tf-font-scale': ui.settings.fontScale } as CSSProperties}>
        <div className="tf-studio-boot is-error">
          <StudioIcon name="alert" size={22} />
          <div>
            <strong>无法打开工作台</strong>
            <span>{loadError ?? '未知错误'}</span>
          </div>
          <button type="button" className="tf-button" onClick={() => void load()}>重试</button>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`tf-page tf-studio${theme === 'dark' ? ' tf-page--dark' : ''}${inspectorOpen ? ' has-inspector' : ''}`}
      style={{ '--tf-font-scale': ui.settings.fontScale } as CSSProperties}
    >
      <header className="tf-studio-top">
        <div className="tf-studio-brand">
          <span className="tf-studio-brand__mark">TF</span>
          <span className="tf-studio-brand__text">
            <strong>流程工作台</strong>
            <em>Flow Studio</em>
          </span>
        </div>
        <div className="tf-studio-top__flow">
          <div className="tf-studio-top__name">
            <h1>{workflow?.name ?? '未选择流程'}</h1>
            {workflow !== undefined && (
              <span className={`tf-badge tf-badge--${workflow.status}`}>
                {workflow.status === 'published'
                  ? `已发布 v${workflow.publishedVersion ?? workflow.version}`
                  : '草稿'}
              </span>
            )}
            {headerRun !== undefined && (
              <span className={`tf-run-chip is-${headerRun.status}`}>
                <i />
                {RUN_STATUS_LABEL[headerRun.status] ?? headerRun.status}
              </span>
            )}
          </div>
          <div className="tf-studio-top__sub">
            <span className={`tf-save-state${dirty ? ' is-dirty' : saving ? ' is-saving' : ''}${saveError !== undefined ? ' is-error' : ''}`}>
              {saveError ?? (saving ? '保存中…' : dirty ? '有未保存修改' : '已自动保存')}
            </span>
            {workflow !== undefined && (
              <span className="tf-num">{workflow.nodes.length} 节点 · {workflow.edges.length} 连线</span>
            )}
          </div>
        </div>
        <div className="tf-studio-top__actions">
          <button
            type="button"
            className={`tf-top-action tf-top-action--inbox${tasks.length > 0 ? ' has-tasks' : ''}`}
            onClick={() => setInboxOpen(true)}
            title="人工收件箱"
          >
            <StudioIcon name="inbox" size={16} />
            <span className="tf-top-action__label">收件箱</span>
            {tasks.length > 0 && <b className="tf-top-action__badge tf-num">{tasks.length}</b>}
          </button>
          <button
            type="button"
            className="tf-top-action"
            onClick={() => void saveNow().then(() => toast('已保存')).catch(() => undefined)}
            disabled={!dirty || saving}
            title="保存"
          >
            <StudioIcon name="save" size={16} />
            <span className="tf-top-action__label">{saving ? '保存中' : '保存'}</span>
          </button>
          <button
            type="button"
            className="tf-top-action"
            onClick={() => void publish()}
            disabled={workflow === undefined || publishing || !validation.ok}
            title={validation.ok ? '发布流程' : '先修正结构问题'}
          >
            <StudioIcon name="publish" size={16} />
            <span className="tf-top-action__label">{publishing ? '发布中' : '发布'}</span>
          </button>
          {activeRun !== undefined ? (
            <button type="button" className="tf-top-action tf-top-action--danger" onClick={() => void cancelRun()}>
              <StudioIcon name="cancel" size={16} />
              <span className="tf-top-action__label">取消运行</span>
            </button>
          ) : (
            <button
              type="button"
              className="tf-top-action tf-top-action--primary"
              onClick={() => void runWorkflow()}
              disabled={workflow === undefined || starting || !validation.ok}
              title={validation.ok ? '运行当前草稿' : '先修正结构问题'}
            >
              <StudioIcon name="play" size={16} />
              <span className="tf-top-action__label">{starting ? '启动中' : '运行'}</span>
            </button>
          )}
          <button
            type="button"
            className="tf-account-chip"
            onClick={() => setSettingsOpen(true)}
            aria-label={`账户：${account?.account.name ?? '游客'}`}
            title="账户与工具库"
          >
            <span className="tf-account-chip__avatar" aria-hidden="true">
              {accountInitial(account?.account.name ?? '游客')}
            </span>
            <span className="tf-account-chip__name">{account?.account.name ?? '游客'}</span>
          </button>
          <button type="button" className="tf-icon-button tf-top-icon" onClick={() => setSettingsOpen(true)} aria-label="设置" title="设置">
            <StudioIcon name="more" size={17} />
          </button>
          <button type="button" className="tf-icon-button tf-top-icon" onClick={toggle} aria-label="切换主题" title={theme === 'dark' ? '切到浅色' : '切到深色'}>
            <StudioIcon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          </button>
        </div>
      </header>

      <div className="tf-studio-body">
        <aside className="tf-studio-left">
          <StudioRail
            key={account?.account.id ?? 'loading'}
            workflows={workflows}
            account={account?.account}
            selectedId={selectedId}
            runs={runs}
            busy={railBusy}
            onSelect={id => void selectWorkflow(id)}
            onCreate={createWorkflow}
          />
          <NodePalette
            tools={account?.tools ?? []}
            accountId={account?.account.id}
            onAdd={addNodeAtCenter}
            onNewTool={() => {
              setEditingTool(undefined)
              setToolEditorOpen(true)
            }}
          />
        </aside>

        <main className="tf-studio-main">
          {workflow === undefined ? (
            <div className="tf-studio-none">
              <StudioIcon name="branch" size={28} />
              <h2>还没有流程</h2>
              <p>在左侧创建一个流程，或从节点库拖入第一个信源节点。</p>
            </div>
          ) : (
            <>
              <div className="tf-studio-canvasbar">
                <button
                  type="button"
                  className={`tf-structure-chip${validation.ok ? ' is-ok' : ' is-warn'}`}
                  onClick={() => {
                    setSelectedNodeId(undefined)
                    setFlowPanelOpen(true)
                  }}
                  title={validation.errors.join('\n')}
                >
                  <StudioIcon name={validation.ok ? 'check' : 'alert'} size={13} />
                  {validation.ok ? '结构检查通过' : `${validation.errors.length} 项待修正`}
                </button>
                <span className="tf-studio-canvasbar__hint">
                  {selectedNode === undefined ? '双击空白处快速添加 · 拖拽节点移动' : '双击卡片标题可改名'}
                </span>
                <div className="tf-studio-canvasbar__actions">
                  <button
                    type="button"
                    className="tf-studio-canvasbar__run"
                    onClick={() => {
                      setSelectedNodeId(undefined)
                      setFlowPanelOpen(true)
                    }}
                  >
                    <StudioIcon name="file" size={13} />
                    流程设置
                  </button>
                  <button
                    type="button"
                    className="tf-studio-canvasbar__run"
                    onClick={() => setRunOpen(current => !current)}
                  >
                    <StudioIcon name="inbox" size={13} />
                    {runOpen ? '收起运行面板' : '运行面板'}
                  </button>
                </div>
              </div>
              {currentRun !== undefined && (
                <RunProgress
                  run={currentRun}
                  onOpenRun={() => setRunOpen(true)}
                  onSelectNode={id => selectNode(id)}
                />
              )}
              <div className="tf-studio-stage">
                <ReactFlowProvider>
                  <StudioCanvas
                    workflow={workflow}
                    nodes={workflow.nodes}
                    edges={workflow.edges}
                    tools={account?.tools ?? []}
                    accountId={account?.account.id}
                    selectedNodeId={selectedNodeId}
                    focusNode={focusNode}
                    layoutNonce={layoutNonce}
                    run={currentRun}
                    onSelectNode={selectNode}
                    onAddNode={addNode}
                    onMoveNode={moveNode}
                    onCommitMove={commitMove}
                    onDeleteNode={deleteNode}
                    onDeleteEdge={deleteEdge}
                    onConnect={connect}
                    onRenameNode={renameNode}
                    onAutoLayout={autoLayout}
                    onToast={message => toast(message, 'warn')}
                    onOpenRun={() => setRunOpen(true)}
                  />
                </ReactFlowProvider>
                <RunDrawer
                  run={currentRun}
                  open={runOpen}
                  onClose={() => setRunOpen(false)}
                  onOpenInbox={() => setInboxOpen(true)}
                  onSelectNode={id => selectNode(id)}
                  onReceiveWait={receiveWait}
                />
              </div>
            </>
          )}
        </main>

        {workflow !== undefined && (
          <StudioInspector
            workflow={workflow}
            workflows={workflows}
            modelCatalog={modelCatalog}
            node={selectedNode}
            validation={validation}
            run={currentRun}
            activeRun={activeRun}
            saving={saving}
            onUpdateNode={updateNode}
            onDeleteNode={() => {
              if (selectedNodeId !== undefined) deleteNode(selectedNodeId)
            }}
            onUpdateWorkflow={updateWorkflowMeta}
            onUpdateConfig={updateWorkflowConfig}
            onDeleteWorkflow={() => void removeWorkflow()}
            onEditTool={tool => {
              setEditingTool(tool)
              setToolEditorOpen(true)
            }}
            onOpenRun={() => setRunOpen(true)}
            onOpenInbox={() => setInboxOpen(true)}
            onClose={() => {
              setSelectedNodeId(undefined)
              setFlowPanelOpen(false)
            }}
            running={starting}
            onRun={() => void runWorkflow()}
            onCancelRun={() => void cancelRun()}
          />
        )}
      </div>

      <TaskInbox
        tasks={tasks}
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        onDecide={decideTask}
      />

      {settingsOpen && (
        <SettingsDialog
          fontScale={ui.settings.fontScale}
          account={account}
          onChange={value => ui.setFontScale(value)}
          onLogin={loginAccount}
          onRegister={registerAccount}
          onLogout={logoutAccount}
          onChangePassword={changeAccountPassword}
          onDeleteAccount={deleteCurrentAccount}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <ToolEditorDialog
        open={toolEditorOpen}
        initial={editingTool}
        tools={account?.tools ?? []}
        onClose={() => {
          setToolEditorOpen(false)
          setEditingTool(undefined)
        }}
        onSave={saveCustomTool}
      />

      <div className="tf-toast-stack" aria-live="polite">
        {toasts.map(entry => (
          <div key={entry.id} className={`tf-toast is-${entry.level}`}>
            <StudioIcon name={entry.level === 'error' ? 'alert' : entry.level === 'warn' ? 'bolt' : 'check'} size={14} />
            <span>{entry.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
