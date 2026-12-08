declare module '@deepseek-ai/dsh-client-ui-primitives/client' {
  import type { ReactElement } from 'react'

  export interface MarkdownCodeLabels {
    copyLabel: string
    copiedLabel: string
    toolbarLabels?: {
      codeLabel: string
      wrapLabel: string
      unwrapLabel: string
    }
  }

  export interface MarkdownLabels {
    code: MarkdownCodeLabels
    footnotes: string
  }

  export function MarkdownText(props: {
    text: string
    streaming?: boolean
    labels: MarkdownLabels
    variant?: 'body' | 'compact'
    omitHtml?: boolean
    textInteractionSource?: boolean
  }): ReactElement
}
