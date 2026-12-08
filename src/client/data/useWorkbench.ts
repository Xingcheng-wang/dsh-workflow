import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  CapabilityBinding,
  ExportDocument,
  ProcessPresetMap,
  ProcessRecord,
  RunSummary,
} from '../../shared/types'
import {
  ApiError,
  continueEditing,
  createProcess,
  importProcess,
  listProcesses,
  pinProcess,
  publishProcess,
  readProcess,
  setProcessBinding,
  setProcessPresets,
  updateProcess,
  type CreateProcessInput,
  type PublishResult,
  type UpdateProcessInput,
} from './api'
import { subscribeProcessEvents, type ConnectionState } from './events'
import {
  applyBaseline,
  applyEvent,
  initialProcessData,
  upsertProcess,
  type ProcessDataState,
  type WorkbenchEvent,
} from './reducer'

export type LoadState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly code: string }
  | { readonly status: 'ready'; readonly data: ProcessDataState }

export interface WorkbenchModel {
  readonly state: LoadState
  readonly connection: ConnectionState
  readonly processes: readonly ProcessRecord[]
  readonly latestRuns: Readonly<Record<string, RunSummary>>
  readonly selected: ProcessRecord | undefined
  readonly selectedId: string | undefined
  readonly selectedMissing: boolean
  readonly select: (id: string) => void
  readonly reload: () => void
  readonly create: (input: CreateProcessInput) => Promise<ProcessRecord>
  readonly save: (id: string, input: UpdateProcessInput) => Promise<ProcessRecord>
  readonly publish: (id: string, revision: number) => Promise<PublishResult>
  readonly edit: (id: string, revision: number) => Promise<ProcessRecord>
  readonly pin: (id: string, pinned: boolean) => Promise<ProcessRecord>
  readonly setPresets: (
    id: string,
    presets: ProcessPresetMap,
  ) => Promise<ProcessRecord>
  readonly setBinding: (
    id: string,
    stepId: string,
    binding: CapabilityBinding | null,
  ) => Promise<ProcessRecord>
  readonly importDocument: (document: ExportDocument) => Promise<ProcessRecord>
  readonly refresh: (id: string) => Promise<ProcessRecord>
}

export function useWorkbench(): WorkbenchModel {
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const [connection, setConnection] = useState<ConnectionState>('connecting')
  const [selectedId, setSelectedId] = useState<string>()
  const generation = useRef(0)
  const cleanupRef = useRef<() => void>(() => {})

  const reload = useCallback(() => {
    cleanupRef.current()

    const current = ++generation.current
    setState({ status: 'loading' })
    setConnection('connecting')

    const controller = new AbortController()
    const unsubscribe = subscribeProcessEvents({
      onBaseline: baseline => {
        if (current !== generation.current) return
        setState(previous => ({
          status: 'ready',
          data: applyBaseline(
            previous.status === 'ready' ? previous.data : initialProcessData,
            baseline,
          ),
        }))
      },
      onEvent: (event: WorkbenchEvent) => {
        if (current !== generation.current) return
        setState(previous => previous.status === 'ready'
          ? { status: 'ready', data: applyEvent(previous.data, event) }
          : previous)
      },
      onState: next => {
        if (current !== generation.current) return
        setConnection(next)
      },
    })

    cleanupRef.current = () => {
      controller.abort()
      unsubscribe()
    }

    listProcesses(controller.signal).then(
      processes => {
        if (current !== generation.current) return
        setState(previous => previous.status === 'ready'
          ? previous
          : {
              status: 'ready',
              data: applyBaseline(initialProcessData, { seq: 0, processes }),
            })
      },
      (error: unknown) => {
        if (current !== generation.current) return
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState(previous => previous.status === 'ready'
          ? previous
          : {
              status: 'error',
              code: error instanceof ApiError ? error.code : 'network',
            })
      },
    )
  }, [])

  useEffect(() => {
    reload()
    return () => cleanupRef.current()
  }, [reload])

  const put = useCallback((process: ProcessRecord) => {
    setState(previous => previous.status === 'ready'
      ? { status: 'ready', data: upsertProcess(previous.data, process) }
      : previous)
  }, [])

  const create = useCallback(async (input: CreateProcessInput): Promise<ProcessRecord> => {
    const process = await createProcess(input)
    put(process)
    setSelectedId(process.id)
    return process
  }, [put])

  const save = useCallback(async (
    id: string,
    input: UpdateProcessInput,
  ): Promise<ProcessRecord> => {
    const process = await updateProcess(id, input)
    put(process)
    return process
  }, [put])

  const publish = useCallback(async (
    id: string,
    revision: number,
  ): Promise<PublishResult> => {
    const result = await publishProcess(id, revision)
    put(result.process)
    return result
  }, [put])

  const edit = useCallback(async (
    id: string,
    revision: number,
  ): Promise<ProcessRecord> => {
    const process = await continueEditing(id, revision)
    put(process)
    return process
  }, [put])

  const pin = useCallback(async (
    id: string,
    pinned: boolean,
  ): Promise<ProcessRecord> => {
    const process = await pinProcess(id, pinned)
    put(process)
    return process
  }, [put])

  const setPresets = useCallback(async (
    id: string,
    presets: ProcessPresetMap,
  ): Promise<ProcessRecord> => {
    const process = await setProcessPresets(id, presets)
    put(process)
    return process
  }, [put])

  const setBinding = useCallback(async (
    id: string,
    stepId: string,
    binding: CapabilityBinding | null,
  ): Promise<ProcessRecord> => {
    const process = await setProcessBinding(id, stepId, binding)
    put(process)
    return process
  }, [put])

  const importDocument = useCallback(async (
    document: ExportDocument,
  ): Promise<ProcessRecord> => {
    const process = await importProcess(document)
    put(process)
    setSelectedId(process.id)
    return process
  }, [put])

  const refresh = useCallback(async (id: string): Promise<ProcessRecord> => {
    const process = await readProcess(id)
    put(process)
    return process
  }, [put])

  const select = useCallback((id: string) => setSelectedId(id), [])

  const processes = state.status === 'ready' ? state.data.processes : []
  const latestRuns = state.status === 'ready' ? state.data.latestRuns : {}
  const selected = selectedId === undefined
    ? processes[0]
    : processes.find(process => process.id === selectedId)

  useEffect(() => {
    if (state.status !== 'ready' || selectedId !== undefined) return
    const first = state.data.processes[0]
    if (first !== undefined) setSelectedId(first.id)
  }, [state, selectedId])
  const selectedMissing = state.status === 'ready'
    && selectedId !== undefined
    && selected === undefined

  return {
    state,
    connection,
    processes,
    latestRuns,
    selected,
    selectedId: selected?.id,
    selectedMissing,
    select,
    reload,
    create,
    save,
    publish,
    edit,
    pin,
    setPresets,
    setBinding,
    importDocument,
    refresh,
  }
}
