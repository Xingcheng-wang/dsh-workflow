import { ApiError } from './api'

const MESSAGES: Record<string, string> = {
  network: '无法连接本地服务，请确认 DSH Web 正在运行。',
  forbidden: '当前会话没有访问权限。请刷新页面，或重新从 DSH 打开。',
  'store-unavailable': '本地存储暂时不可用。请稍后重试。',
  'store-busy': '数据正在写入，请稍后重试。',
  'store-full': '流程库已达到大小上限，请先删除不再使用的流程。',
  'invalid-body': '提交的内容不符合要求，请检查后重试。',
  'invalid-json': '文件不是有效的 JSON。',
  'payload-too-large': '内容过大，请精简流程后重试。',
  'not-found': '这个流程不存在，可能已在其他窗口删除。',
  'revision-conflict': '这个流程已在其他窗口更新，请重新载入后再保存。',
  'process-locked': '流程已发布或归档，请先继续编辑。',
  'invalid-state': '当前状态不能执行这个操作。',
  'invalid-graph': '流程结构不完整，请检查节点和连线。',
  'invalid-import': '导入文件不是本站导出的有效流程。',
  'import-too-large': '导入文件不能超过 256 KB。',
  'not-published': '这个流程还没有发布，请先发布再运行。',
  'active-run': '这个流程已有运行中的记录，请先继续或取消它。',
  'run-full': '运行记录已达到大小上限，请取消后重新开始。',
  'run-store-unavailable': '运行记录存储暂时不可用，请稍后重试。',
  'preset-disabled': '这个步骤没有启用该信息收集项。',
  'discovery-unavailable': '能力发现暂时不可用，请稍后重试。',
  'invalid-binding': '绑定信息不符合要求，请重新解析后再试。',
  'invalid-step': '选择的步骤不存在，请刷新后重试。',
  'tracking-not-configured': '内部物流系统尚未接入；当前不会显示或推测船位。',
  'tracking-unavailable': '内部物流系统暂时不可用，请稍后重试。',
  'invalid-tracking-query': '查询条件不符合要求。',
  'invalid-file': '附件内容或元数据无效。',
  'file-too-large': '附件不能超过 5 MB。',
  'unsupported-file-type': '不支持这种附件类型。',
  'file-store-unavailable': '附件存储暂时不可用，请稍后重试。',
  'request-failed': '请求失败，请稍后重试。',
}

export function describeError(code: string): string {
  return MESSAGES[code] ?? '操作没有完成，请稍后重试。'
}

/** Prefer the server's readable message, then the local code mapping. */
export function describeFailure(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.message !== '' && error.message !== error.code) return error.message
    return describeError(error.code)
  }
  return describeError('network')
}
