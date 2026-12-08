import type { StepKind } from '../shared/types'

export interface StepKindMeta {
  readonly kind: StepKind
  readonly label: string
  readonly hint: string
}

export const STEP_KINDS: readonly StepKindMeta[] = [
  { kind: 'human', label: '人工', hint: '由人填写、确认或审批' },
  { kind: 'agent', label: 'Agent', hint: '由 Agent 理解、生成或决策' },
  { kind: 'wait', label: '外部等待', hint: '等待外部事件或第三方回传' },
  { kind: 'auto', label: '自动工具', hint: '调用工具、脚本或接口自动执行' },
]

export const STEP_KIND_LABEL: Readonly<Record<StepKind, string>> = {
  human: '人工',
  agent: 'Agent',
  wait: '外部等待',
  auto: '自动工具',
}

export const STEP_KIND_COLOR: Readonly<Record<StepKind, string>> = {
  human: 'var(--tf-kind-human)',
  agent: 'var(--tf-kind-agent)',
  wait: 'var(--tf-kind-wait)',
  auto: 'var(--tf-kind-auto)',
}

export function stepKindLabel(kind: StepKind): string {
  return STEP_KIND_LABEL[kind]
}
