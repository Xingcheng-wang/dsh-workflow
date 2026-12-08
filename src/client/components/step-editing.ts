import { createContext } from 'react'
import type { StepNodeData } from '../editor/graph'

export interface StepEditing {
  readonly editable: boolean
  updateNode(id: string, patch: Partial<StepNodeData>): void
}

export const StepEditingContext = createContext<StepEditing>({
  editable: false,
  updateNode: () => undefined,
})
