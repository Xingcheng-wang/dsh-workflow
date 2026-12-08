import { defaultLane } from '../../shared/process'
import type { Lane, ProcessRecord, ProcessStatus } from '../../shared/types'

export interface EditorMeta {
  readonly processId: string | null
  readonly baseRevision: number
  readonly name: string
  readonly description: string
  readonly lane: Lane
  readonly dirty: boolean
  readonly selectedNodeId: string | null
  readonly selectedEdgeId: string | null
  readonly remoteRevision: number | null
  readonly status: ProcessStatus | null
  readonly version: number
  readonly publishedVersion: number | null
  readonly pinned: boolean
}

export const initialEditorMeta: EditorMeta = {
  processId: null,
  baseRevision: 0,
  name: '',
  description: '',
  lane: defaultLane(),
  dirty: false,
  selectedNodeId: null,
  selectedEdgeId: null,
  remoteRevision: null,
  status: null,
  version: 1,
  publishedVersion: null,
  pinned: false,
}

export type EditorAction =
  | { readonly type: 'load'; readonly process: ProcessRecord }
  | { readonly type: 'sync'; readonly process: ProcessRecord }
  | {
      readonly type: 'meta'
      readonly patch: Partial<Pick<EditorMeta, 'name' | 'description' | 'lane'>>
    }
  | { readonly type: 'dirty' }
  | {
      readonly type: 'select'
      readonly nodeId: string | null
      readonly edgeId: string | null
    }
  | { readonly type: 'saved'; readonly process: ProcessRecord }
  | { readonly type: 'conflict'; readonly revision?: number }
  | { readonly type: 'dismiss-remote' }
  | { readonly type: 'reset'; readonly process: ProcessRecord }
  | { readonly type: 'clear' }

function fromRecord(process: ProcessRecord): EditorMeta {
  return {
    processId: process.id,
    baseRevision: process.revision,
    name: process.name,
    description: process.description,
    lane: { ...process.lane },
    dirty: false,
    selectedNodeId: null,
    selectedEdgeId: null,
    remoteRevision: null,
    status: process.status,
    version: process.version,
    publishedVersion: process.publishedVersion,
    pinned: process.pinned,
  }
}

function selectionOf(
  state: EditorMeta,
  process: ProcessRecord,
): Pick<EditorMeta, 'selectedNodeId' | 'selectedEdgeId'> {
  const selectedNodeId = state.selectedNodeId !== null
    && process.nodes.some(node => node.id === state.selectedNodeId)
    ? state.selectedNodeId
    : null
  const selectedEdgeId = state.selectedEdgeId !== null
    && process.edges.some(edge => edge.id === state.selectedEdgeId)
    ? state.selectedEdgeId
    : null
  return { selectedNodeId, selectedEdgeId }
}

function withStatus(state: EditorMeta, process: ProcessRecord): EditorMeta {
  return {
    ...state,
    status: process.status,
    version: process.version,
    publishedVersion: process.publishedVersion,
    pinned: process.pinned,
  }
}

export function editorReducer(state: EditorMeta, action: EditorAction): EditorMeta {
  switch (action.type) {
    case 'load':
    case 'reset':
      return fromRecord(action.process)

    case 'sync': {
      const { process } = action
      if (state.processId !== process.id) return fromRecord(process)
      if (process.revision === state.baseRevision) return withStatus(state, process)
      if (process.revision < state.baseRevision) return withStatus(state, process)
      if (!state.dirty) {
        return { ...fromRecord(process), ...selectionOf(state, process) }
      }
      return { ...withStatus(state, process), remoteRevision: process.revision }
    }

    case 'meta':
      return {
        ...state,
        ...action.patch,
        dirty: true,
      }

    case 'dirty':
      return state.dirty ? state : { ...state, dirty: true }

    case 'select':
      return {
        ...state,
        selectedNodeId: action.nodeId,
        selectedEdgeId: action.edgeId,
      }

    case 'saved':
      return {
        ...fromRecord(action.process),
        ...selectionOf(state, action.process),
      }

    case 'conflict':
      return {
        ...state,
        remoteRevision: action.revision ?? state.remoteRevision,
      }

    case 'dismiss-remote':
      return state.remoteRevision === null
        ? state
        : { ...state, remoteRevision: null }

    case 'clear':
      return initialEditorMeta
  }
}
