import { useCallback, useEffect, useRef, useState } from 'react'
import { isTerminalRunStatus, summarizeRun } from '../../shared/run'
import type {
  PresetId,
  RecordFile,
  RunSummary,
  RunView,
} from '../../shared/types'
import {
  addRunRecord,
  cancelRun,
  listRuns,
  pauseRun,
  readRun,
  resumeRun,
  startRun,
  submitRunInput,
} from './api'
import { describeFailure } from './errors'
import { subscribeRunEvents, type ConnectionState } from './events'

export type RunAction =
  | 'start'
  | 'pause'
  | 'resume'
  | 'cancel'
  | 'input'
  | 'record'
  | 'open'

export interface RunModel {
  readonly run: RunView | undefined
  readonly history: readonly RunSummary[]
  readonly loading: boolean
  readonly connection: ConnectionState
  readonly error: string | undefined
  readonly pendingAction: RunAction | undefined
  start(): Promise<void>
  pause(): Promise<void>
  resume(): Promise<void>
  cancel(): Promise<void>
  submitInput(stepId: string, input: Record<string, unknown>): Promise<void>
  addRecord(
    stepId: string,
    presetId: PresetId,
    payload: Record<string, unknown>,
    files?: readonly RecordFile[],
  ): Promise<boolean>
  selectRun(runId: string): void
  refresh(): void
  clearError(): void
}

function sortHistory(runs: readonly RunSummary[]): RunSummary[] {
  return [...runs].sort((a, b) => {
    if (a.startedAt !== b.startedAt) return a.startedAt < b.startedAt ? 1 : -1
    return a.id < b.id ? 1 : a.id > b.id ? -1 : 0
  })
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}

export function useRun(
  processId: string | undefined,
  latest: RunSummary | undefined,
): RunModel {
  const [run, setRun] = useState<RunView>()
  const [history, setHistory] = useState<RunSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [connection, setConnection] = useState<ConnectionState>('connecting')
  const [error, setError] = useState<string>()
  const [pendingAction, setPendingAction] = useState<RunAction>()

  const generation = useRef(0)
  const processIdRef = useRef(processId)
  processIdRef.current = processId
  const latestRef = useRef(latest)
  latestRef.current = latest
  const selectedIdRef = useRef<string | undefined>(undefined)
  const openingRef = useRef<string | undefined>(undefined)
  const autoSwitchRef = useRef(true)
  const detailCleanup = useRef<() => void>(() => {})
  const listAbort = useRef<AbortController | undefined>(undefined)
  const detailAbort = useRef<AbortController | undefined>(undefined)
  const revisionRef = useRef<{ id: string; revision: number } | undefined>(undefined)

  const setSelected = useCallback((id: string | undefined) => {
    selectedIdRef.current = id
  }, [])

  const updateHistorySummary = useCallback((view: RunView) => {
    const summary = summarizeRun(view)
    setHistory(previous => sortHistory([
      ...previous.filter(item => item.id !== summary.id),
      summary,
    ]))
  }, [])

  const applyView = useCallback((view: RunView): boolean => {
    if (selectedIdRef.current !== undefined && view.id !== selectedIdRef.current) {
      return false
    }
    const current = revisionRef.current
    if (current !== undefined
      && current.id === view.id
      && view.revision < current.revision) {
      return false
    }
    revisionRef.current = { id: view.id, revision: view.revision }
    setRun(view)
    updateHistorySummary(view)
    return true
  }, [updateHistorySummary])

  const refreshHistory = useCallback(async (gen = generation.current): Promise<void> => {
    const activeProcess = processIdRef.current
    if (activeProcess === undefined) return
    try {
      const list = await listRuns(activeProcess)
      if (gen === generation.current) setHistory(list)
    } catch {
      // The run detail stream remains authoritative; a failed history refresh
      // must not hide the live run.
    }
  }, [])

  const attach = useCallback((view: RunView, gen: number) => {
    detailCleanup.current()
    let stopped = false
    let unsubscribe: (() => void) | undefined
    const close = (): void => {
      if (stopped) return
      stopped = true
      unsubscribe?.()
      if (gen === generation.current) setConnection('online')
    }
    unsubscribe = subscribeRunEvents(view.id, {
      onBaseline: next => {
        if (gen !== generation.current) return
        if (!applyView(next)) return
        if (isTerminalRunStatus(next.status)) {
          void refreshHistory(gen)
          close()
        }
      },
      onRun: (next, ended) => {
        if (gen !== generation.current) return
        if (!applyView(next)) return
        if (ended || isTerminalRunStatus(next.status)) {
          void refreshHistory(gen)
          close()
        }
      },
      onState: next => {
        if (gen === generation.current && !stopped) setConnection(next)
      },
    })
    detailCleanup.current = () => {
      stopped = true
      unsubscribe?.()
    }
  }, [applyView, refreshHistory])

  const openRun = useCallback(async (runId: string, gen: number): Promise<void> => {
    if (openingRef.current === runId) return
    openingRef.current = runId
    setSelected(runId)
    setError(undefined)
    setLoading(true)
    detailAbort.current?.abort()
    detailCleanup.current()
    const controller = new AbortController()
    detailAbort.current = controller
    try {
      const view = await readRun(runId, controller.signal)
      if (gen !== generation.current || selectedIdRef.current !== view.id) return
      applyView(view)
      if (isTerminalRunStatus(view.status)) {
        setConnection('online')
      } else {
        attach(view, gen)
      }
    } catch (cause) {
      if (gen !== generation.current || isAbort(cause)) return
      setError(describeFailure(cause))
      setRun(undefined)
    } finally {
      const wasCurrent = openingRef.current === runId
      if (wasCurrent) openingRef.current = undefined
      if (wasCurrent && gen === generation.current) setLoading(false)
    }
  }, [attach, setSelected, updateHistorySummary])

  useEffect(() => {
    generation.current += 1
    const gen = generation.current
    listAbort.current?.abort()
    detailAbort.current?.abort()
    detailCleanup.current()
    detailCleanup.current = () => {}
    setSelected(undefined)
    openingRef.current = undefined
    revisionRef.current = undefined
    autoSwitchRef.current = true
    setRun(undefined)
    setHistory([])
    setError(undefined)
    setConnection('connecting')

    if (processId === undefined) {
      setLoading(false)
      return undefined
    }

    setLoading(true)
    const controller = new AbortController()
    listAbort.current = controller
    listRuns(processId, controller.signal).then(
      list => {
        if (gen !== generation.current) return
        setHistory(list)
        const id = selectedIdRef.current ?? latestRef.current?.id ?? list[0]?.id
        if (id !== undefined) {
          void openRun(id, gen)
        } else {
          setLoading(false)
        }
      },
      cause => {
        if (gen !== generation.current || isAbort(cause)) return
        setError(describeFailure(cause))
        setLoading(false)
      },
    )

    return () => {
      generation.current += 1
      controller.abort()
      detailAbort.current?.abort()
      detailCleanup.current()
      detailCleanup.current = () => {}
    }
  }, [processId, openRun, setSelected])

  const latestId = latest?.id
  useEffect(() => {
    if (processId === undefined || latestId === undefined) return
    if (selectedIdRef.current === latestId) return
    if (selectedIdRef.current !== undefined && !autoSwitchRef.current) return
    void openRun(latestId, generation.current)
  }, [processId, latestId, openRun])

  const act = useCallback(async (
    kind: RunAction,
    action: () => Promise<RunView>,
  ): Promise<boolean> => {
    const gen = generation.current
    setPendingAction(kind)
    setError(undefined)
    try {
      const view = await action()
      if (gen !== generation.current) return false
      if (kind !== 'start' && selectedIdRef.current !== view.id) return false
      setSelected(view.id)
      applyView(view)
      if (isTerminalRunStatus(view.status)) {
        setConnection('online')
      } else {
        attach(view, gen)
      }
      return true
    } catch (cause) {
      if (gen === generation.current) setError(describeFailure(cause))
      return false
    } finally {
      if (gen === generation.current) setPendingAction(undefined)
    }
  }, [applyView, attach, setSelected])

  const start = useCallback(async (): Promise<void> => {
    const pid = processIdRef.current
    if (pid === undefined) return
    autoSwitchRef.current = true
    await act('start', () => startRun(pid))
  }, [act])

  const pause = useCallback(async (): Promise<void> => {
    const current = selectedIdRef.current
    if (current === undefined) return
    await act('pause', () => pauseRun(current))
  }, [act])

  const resume = useCallback(async (): Promise<void> => {
    const current = selectedIdRef.current
    if (current === undefined) return
    await act('resume', () => resumeRun(current))
  }, [act])

  const cancel = useCallback(async (): Promise<void> => {
    const current = selectedIdRef.current
    if (current === undefined) return
    await act('cancel', () => cancelRun(current))
  }, [act])

  const submitInput = useCallback(async (
    stepId: string,
    input: Record<string, unknown>,
  ): Promise<void> => {
    const current = selectedIdRef.current
    if (current === undefined) return
    await act('input', () => submitRunInput(current, stepId, input))
  }, [act])

  const addRecord = useCallback(async (
    stepId: string,
    presetId: PresetId,
    payload: Record<string, unknown>,
    files?: readonly RecordFile[],
  ): Promise<boolean> => {
    const current = selectedIdRef.current
    if (current === undefined) return false
    return act('record', () => addRunRecord(current, {
      stepId,
      presetId,
      payload,
      ...(files === undefined ? {} : { files }),
    }))
  }, [act])

  const selectRun = useCallback((runId: string): void => {
    autoSwitchRef.current = false
    void openRun(runId, generation.current)
  }, [openRun])

  const refresh = useCallback((): void => {
    const gen = generation.current
    void refreshHistory(gen)
    const id = selectedIdRef.current ?? latestRef.current?.id
    if (id !== undefined) void openRun(id, gen)
    else setLoading(false)
  }, [openRun, refreshHistory])

  const clearError = useCallback(() => setError(undefined), [])

  return {
    run,
    history,
    loading,
    connection,
    error,
    pendingAction,
    start,
    pause,
    resume,
    cancel,
    submitInput,
    addRecord,
    selectRun,
    refresh,
    clearError,
  }
}
