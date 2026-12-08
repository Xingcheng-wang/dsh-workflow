import { describe, expect, it } from 'vitest'
import {
  CATEGORY_ORDER,
  NODE_TYPES,
  createDemoWorkflowInput,
  createTutorialWorkflowInput,
  layoutNodesCompact,
  nodeTypesForCategory,
} from '../src/shared/studio-registry.js'
import { validateRunnableGraph } from '../src/shared/studio-validate.js'
import {
  createToolNode,
  normalizeCustomTool,
  renderToolTemplate,
  toolNodeType,
} from '../src/shared/studio-tools.js'

describe('studio registry', () => {
  it('exposes exactly the three user-facing categories', () => {
    expect([...CATEGORY_ORDER]).toEqual(['source', 'control', 'action'])
    for (const category of CATEGORY_ORDER) {
      expect(nodeTypesForCategory(category).length).toBeGreaterThan(0)
    }
    expect(NODE_TYPES.some(type => type.trade === true)).toBe(true)
    expect(NODE_TYPES.some(type => type.available === false)).toBe(false)
    for (const id of ['source.sample', 'action.optimize', 'action.recheck']) {
      expect(NODE_TYPES.find(type => type.id === id)?.trade).toBe(true)
    }
  })

  it('lays out by structure: branches stack, sequential ranks never wrap', () => {
    const demo = createDemoWorkflowInput()
    const positions = new Map(demo.nodes.map(node => [node.id, node.position]))
    expect(positions.get('n-trigger')).toEqual({ x: 0, y: 165 })
    expect(positions.get('n-inquiry')).toEqual({ x: 300, y: 165 })
    expect(positions.get('n-split')).toEqual({ x: 600, y: 165 })
    expect(positions.get('n-quotes')).toEqual({ x: 900, y: 80 })
    expect(positions.get('n-docs')).toEqual({ x: 900, y: 250 })
    expect(positions.get('n-join')).toEqual({ x: 1200, y: 165 })
    expect(positions.get('n-approval')).toEqual({ x: 1500, y: 165 })
    expect(positions.get('n-gate')).toEqual({ x: 1800, y: 165 })
    expect(positions.get('n-booking')).toEqual({ x: 2100, y: 80 })
    expect(positions.get('n-exception')).toEqual({ x: 2100, y: 250 })
    expect(positions.get('n-end')).toEqual({ x: 2700, y: 165 })
    const maxX = Math.max(...demo.nodes.map(node => node.position.x))
    const maxY = Math.max(...demo.nodes.map(node => node.position.y))
    expect(maxX).toBe(2700)
    expect(maxY).toBe(250)
  })

  it('produces a runnable demo graph', () => {
    const demo = createDemoWorkflowInput()
    const validation = validateRunnableGraph(demo.nodes, demo.edges)
    expect(validation.ok).toBe(true)
    expect(validation.triggerNodeId).toBe('n-trigger')
  })

  it('produces a generic account-aware guest tutorial without trade nodes', () => {
    const tutorial = createTutorialWorkflowInput()
    const validation = validateRunnableGraph(tutorial.nodes, tutorial.edges)
    expect(validation.ok).toBe(true)
    expect(validation.triggerNodeId).toBe('tutorial-start')
    expect(tutorial.nodes.some(node => node.typeId.startsWith('trade.'))).toBe(false)
    expect(tutorial.nodes.some(node => node.typeId === 'human.input')).toBe(true)
    expect(tutorial.description).toContain('账户')
    const task = tutorial.nodes.find(node => node.id === 'tutorial-intake')
    expect(JSON.stringify(task?.fields)).toContain('当前账户')
    expect(tutorial.nodes.some(node => node.typeId === 'control.exclusive')).toBe(true)
    expect(tutorial.nodes.some(node => node.typeId === 'control.parallel')).toBe(true)
    expect(tutorial.nodes.some(node => node.typeId === 'human.approval')).toBe(true)
    expect(tutorial.nodes.some(node => node.typeId === 'agent.task')).toBe(true)
    expect(tutorial.nodes.some(node => node.typeId === 'action.set')).toBe(true)
  })

  it('keeps unstable layout input stable and deterministic', () => {
    const demo = createDemoWorkflowInput()
    const again = layoutNodesCompact(demo.nodes, demo.edges)
    expect(again.map(node => node.position)).toEqual(demo.nodes.map(node => node.position))
  })

  it('turns a custom tool definition into a runnable execution node', () => {
    const parsed = normalizeCustomTool({
      id: 'quote-lookup',
      name: '查询货代报价',
      description: '按航线读取报价',
      icon: 'search',
      handler: 'log',
      parameters: [
        { key: 'lane', label: '航线', type: 'text', required: true },
      ],
      messageTemplate: '查询 {{lane}} 的报价',
      version: 1,
      createdAt: '2026-12-08T00:00:00.000Z',
      updatedAt: '2026-12-08T00:00:00.000Z',
    })
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(toolNodeType(parsed.value).id).toBe('tool.quote-lookup')
    expect(toolNodeType(parsed.value).customTool).toBe(true)
    const tool = createToolNode(parsed.value, 'n-tool', { x: 0, y: 0 })
    expect(tool.tool?.parameters[0]?.key).toBe('lane')
    expect(tool.fields.lane).toBe('')
    expect(renderToolTemplate('查询 {{lane}}', { lane: '上海→釜山' })).toBe('查询 上海→釜山')

    const demo = createDemoWorkflowInput()
    const trigger = demo.nodes.find(node => node.id === 'n-trigger')!
    const end = demo.nodes.find(node => node.id === 'n-end')!
    const validation = validateRunnableGraph(
      [trigger, tool, end],
      [
        { id: 'e-tool-1', from: trigger.id, to: tool.id, fromPort: 'out' },
        { id: 'e-tool-2', from: tool.id, to: end.id, fromPort: 'out' },
      ],
    )
    expect(validation.ok).toBe(true)
  })
})
