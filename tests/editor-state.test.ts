import { describe, expect, it } from 'vitest'
import {
  editorReducer,
  initialEditorMeta,
} from '../src/client/editor/editor-state.js'
import type { ProcessRecord, StepNode } from '../src/shared/types.js'

function node(id: string): StepNode {
  return {
    id,
    kind: 'human',
    title: `步骤 ${id}`,
    description: '',
    requirement: '',
    bindingId: null,
    config: {},
    presets: {},
    position: { x: 0, y: 0 },
  }
}

function record(
  id: string,
  revision: number,
  overrides: Partial<ProcessRecord> = {},
): ProcessRecord {
  return {
    id,
    name: `流程 ${id}`,
    description: '',
    status: 'draft',
    pinned: false,
    pinnedAt: null,
    version: 1,
    publishedVersion: null,
    published: null,
    lane: { origin: '', destination: '', commodity: '' },
    nodes: [node('n1'), node('n2')],
    edges: [{ id: 'e1', from: 'n1', to: 'n2' }],
    presets: { quote: false, contact: false, timeline: false, document: false },
    bindings: {},
    revision,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('editor meta reducer', () => {
  it('loads a record as a clean draft', () => {
    const state = editorReducer(initialEditorMeta, { type: 'load', process: record('p1', 3) })
    expect(state).toMatchObject({
      processId: 'p1',
      baseRevision: 3,
      name: '流程 p1',
      dirty: false,
      status: 'draft',
      selectedNodeId: null,
    })
  })

  it('switches to a different process', () => {
    const loaded = editorReducer(initialEditorMeta, {
      type: 'load',
      process: record('p1', 1),
    })
    const next = editorReducer(loaded, {
      type: 'sync',
      process: record('p2', 1),
    })
    expect(next.processId).toBe('p2')
    expect(next.name).toBe('流程 p2')
  })

  it('adopts a newer revision when clean and keeps a valid selection', () => {
    let state = editorReducer(initialEditorMeta, { type: 'load', process: record('p1', 1) })
    state = editorReducer(state, { type: 'select', nodeId: 'n1', edgeId: null })
    const next = editorReducer(state, {
      type: 'sync',
      process: record('p1', 2, { name: '服务端改名' }),
    })
    expect(next).toMatchObject({
      baseRevision: 2,
      name: '服务端改名',
      dirty: false,
      selectedNodeId: 'n1',
      remoteRevision: null,
    })
  })

  it('keeps a dirty draft and records the remote revision', () => {
    let state = editorReducer(initialEditorMeta, { type: 'load', process: record('p1', 1) })
    state = editorReducer(state, { type: 'meta', patch: { name: '本地改名' } })
    const next = editorReducer(state, {
      type: 'sync',
      process: record('p1', 2, { name: '服务端改名' }),
    })
    expect(next).toMatchObject({
      baseRevision: 1,
      name: '本地改名',
      dirty: true,
      remoteRevision: 2,
    })
  })

  it('applies a pin-only update without touching the draft', () => {
    let state = editorReducer(initialEditorMeta, { type: 'load', process: record('p1', 1) })
    state = editorReducer(state, { type: 'meta', patch: { name: '本地改名' } })
    const next = editorReducer(state, {
      type: 'sync',
      process: record('p1', 1, {
        pinned: true,
        pinnedAt: '2026-12-06T00:00:00.000Z',
      }),
    })
    expect(next).toMatchObject({
      pinned: true,
      dirty: true,
      name: '本地改名',
      remoteRevision: null,
    })
  })

  it('clears dirty and remote on save and preserves a surviving selection', () => {
    let state = editorReducer(initialEditorMeta, { type: 'load', process: record('p1', 1) })
    state = editorReducer(state, { type: 'select', nodeId: 'n2', edgeId: null })
    state = editorReducer(state, { type: 'dirty' })
    const saved = record('p1', 2, { name: '已保存' })
    const next = editorReducer(state, { type: 'saved', process: saved })
    expect(next).toMatchObject({
      baseRevision: 2,
      name: '已保存',
      dirty: false,
      remoteRevision: null,
      selectedNodeId: 'n2',
    })
  })

  it('records a conflict and can dismiss the remote notice', () => {
    let state = editorReducer(initialEditorMeta, { type: 'load', process: record('p1', 1) })
    state = editorReducer(state, { type: 'conflict', revision: 5 })
    expect(state.remoteRevision).toBe(5)
    state = editorReducer(state, { type: 'dismiss-remote' })
    expect(state.remoteRevision).toBeNull()
  })

  it('resets a dirty draft to the provided record', () => {
    let state = editorReducer(initialEditorMeta, { type: 'load', process: record('p1', 1) })
    state = editorReducer(state, { type: 'meta', patch: { name: '本地改名' } })
    const next = editorReducer(state, { type: 'reset', process: record('p1', 1) })
    expect(next).toMatchObject({ name: '流程 p1', dirty: false })
  })
})
