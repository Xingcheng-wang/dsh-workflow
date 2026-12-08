import type {
  PublishedSnapshot,
  StepKind,
  StepLogEntry,
  StepNode,
} from '../../shared/types.js'

export type StepEvent =
  | { type: 'log'; level: StepLogEntry['level']; text: string }
  | { type: 'progress'; percent: number; label?: string }
  | { type: 'output'; payload: Record<string, unknown> }
  | { type: 'record'; schemaId: string; payload: Record<string, unknown> }
  | { type: 'await-input'; schemaId: string; prompt: string }
  | { type: 'done' }
  | { type: 'fail'; code: string; message: string }

export interface StepExecutorContext {
  readonly stepTitle: string
  readonly node: StepNode
  readonly definition: PublishedSnapshot
  readonly stepDelayMs: number
  delay(ms: number, signal: AbortSignal): Promise<void>
  waitForInput(signal: AbortSignal): Promise<Record<string, unknown>>
}

export interface StepExecutor {
  readonly id: 'simulated' | 'human' | 'wait' | 'auto'
  run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent>
}

function forceFail(node: StepNode): boolean {
  return node.config.forceFail === true
}

export class SimulatedExecutor implements StepExecutor {
  readonly id = 'simulated' as const

  async *run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent> {
    yield { type: 'log', level: 'info', text: `开始模拟 Agent：「${ctx.stepTitle}」` }
    yield { type: 'progress', percent: 8, label: '读取需求' }
    await ctx.delay(ctx.stepDelayMs, signal)
    if (forceFail(ctx.node)) {
      yield { type: 'progress', percent: 40, label: '模拟失败' }
      yield {
        type: 'fail',
        code: 'simulated-failure',
        message: `模拟执行失败：「${ctx.stepTitle}」`,
      }
      return
    }
    yield { type: 'progress', percent: 55, label: '生成方案' }
    await ctx.delay(ctx.stepDelayMs, signal)
    yield { type: 'progress', percent: 90, label: '整理输出' }
    await ctx.delay(ctx.stepDelayMs, signal)
    yield { type: 'log', level: 'info', text: `模拟 Agent 完成：「${ctx.stepTitle}」` }
    yield {
      type: 'output',
      payload: {
        simulated: true,
        summary: `Agent 已完成「${ctx.stepTitle}」`,
        requirement: ctx.node.requirement,
      },
    }
    yield { type: 'progress', percent: 100 }
    yield { type: 'done' }
  }
}

export class AutoExecutor implements StepExecutor {
  readonly id = 'auto' as const

  async *run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent> {
    const tool = ctx.node.bindingId ?? 'simulated-tool'
    yield { type: 'log', level: 'info', text: `调用模拟工具：${tool}` }
    yield { type: 'progress', percent: 20, label: '调用工具' }
    await ctx.delay(ctx.stepDelayMs, signal)
    if (forceFail(ctx.node)) {
      yield {
        type: 'fail',
        code: 'simulated-failure',
        message: `模拟工具调用失败：「${ctx.stepTitle}」`,
      }
      return
    }
    yield { type: 'progress', percent: 70, label: '处理返回值' }
    await ctx.delay(ctx.stepDelayMs, signal)
    yield { type: 'log', level: 'info', text: `模拟工具返回成功：${tool}` }
    yield {
      type: 'output',
      payload: { simulated: true, tool, status: 'ok', title: ctx.stepTitle },
    }
    yield { type: 'progress', percent: 100 }
    yield { type: 'done' }
  }
}

export class HumanExecutor implements StepExecutor {
  readonly id = 'human' as const

  async *run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent> {
    yield {
      type: 'await-input',
      schemaId: 'human-input',
      prompt: `请填写「${ctx.stepTitle}」的处理结果`,
    }
    const input = await ctx.waitForInput(signal)
    yield { type: 'log', level: 'info', text: '人工输入已提交' }
    yield { type: 'record', schemaId: 'human-input', payload: input }
    yield {
      type: 'output',
      payload: {
        accepted: true,
        text: typeof input.text === 'string' ? input.text : '',
      },
    }
    yield { type: 'done' }
  }
}

export class WaitExecutor implements StepExecutor {
  readonly id = 'wait' as const

  async *run(ctx: StepExecutorContext, signal: AbortSignal): AsyncIterable<StepEvent> {
    yield {
      type: 'await-input',
      schemaId: 'wait-advance',
      prompt: `等待「${ctx.stepTitle}」的外部进展，完成后推进`,
    }
    const input = await ctx.waitForInput(signal)
    yield { type: 'log', level: 'info', text: '外部进展已确认' }
    yield { type: 'record', schemaId: 'wait-advance', payload: input }
    yield {
      type: 'output',
      payload: {
        advanced: true,
        note: typeof input.note === 'string' ? input.note : '',
      },
    }
    yield { type: 'done' }
  }
}

export function executorFor(kind: StepKind): StepExecutor {
  switch (kind) {
    case 'human': return new HumanExecutor()
    case 'wait': return new WaitExecutor()
    case 'auto': return new AutoExecutor()
    case 'agent': return new SimulatedExecutor()
  }
}
