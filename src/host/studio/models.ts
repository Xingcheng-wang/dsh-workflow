import type {
  StudioAgentPreset,
  StudioModelCatalog,
  StudioModelChoice,
  StudioModelProvider,
} from '../../shared/studio-agent.js'

interface LlmProviderLike {
  readonly id: string
  readonly name: string
}

interface LlmModelLike {
  readonly id: string
  readonly name: string
  readonly description?: string
}

interface LlmServiceLike {
  listProviders(): ReadonlyArray<LlmProviderLike>
  listModels(provider: string): Promise<ReadonlyArray<LlmModelLike>>
  resolveModelInfo?(
    provider: string,
    model: string,
    signal?: AbortSignal,
  ): Promise<{
    readonly reasoning?: {
      readonly efforts: ReadonlyArray<{
        readonly id: string
        readonly name: string
        readonly description?: string
      }>
      readonly defaultEffort?: string
    }
  }>
}

interface DefaultModelLike {
  currentSelection(): {
    readonly provider: string
    readonly model: string
    readonly reasoningEffort?: string
  } | undefined
}

interface AgentPresetsLike {
  readonly defaultId?: string
  list(): Promise<ReadonlyArray<{
    readonly id: string
    readonly name?: string
    readonly description?: string
    readonly broken?: string
  }>>
}

export interface StudioModelServices {
  readonly llm?: LlmServiceLike
  readonly defaultModel?: DefaultModelLike
  readonly presets?: AgentPresetsLike
}

export async function loadStudioModelCatalog(
  services: StudioModelServices,
): Promise<StudioModelCatalog> {
  const llm = services.llm
  const failures: Array<{ provider: string; message: string }> = []
  if (llm === undefined) {
    return {
      default: { provider: '', model: '' },
      providers: [],
      failures: [{ provider: '', message: '模型服务不可用' }],
      presets: { items: [] },
    }
  }

  let providers: StudioModelProvider[] = []
  try {
    providers = (await Promise.all(llm.listProviders().map(async provider => {
      try {
        const models = await llm.listModels(provider.id)
        const entries: StudioModelChoice[] = await Promise.all(models.map(async model => {
          let reasoning: StudioModelChoice['reasoning']
          if (llm.resolveModelInfo !== undefined) {
            try {
              const info = await llm.resolveModelInfo(provider.id, model.id)
              if (info.reasoning !== undefined) {
                reasoning = {
                  efforts: info.reasoning.efforts.map(effort => ({
                    id: effort.id,
                    name: effort.name,
                    ...(effort.description === undefined ? {} : { description: effort.description }),
                  })),
                  ...(info.reasoning.defaultEffort === undefined
                    ? {}
                    : { defaultEffort: info.reasoning.defaultEffort }),
                }
              }
            } catch {
              // Model metadata is advisory; keep the model in the catalog.
            }
          }
          return {
            id: model.id,
            name: model.name,
            ...(model.description === undefined ? {} : { description: model.description }),
            ...(reasoning === undefined ? {} : { reasoning }),
          }
        }))
        return {
          id: provider.id,
          name: provider.name,
          models: entries,
        }
      } catch (error) {
        failures.push({
          provider: provider.id,
          message: error instanceof Error ? error.message : String(error),
        })
        return { id: provider.id, name: provider.name, models: [] }
      }
    }))).filter(provider => provider.models.length > 0)
  } catch (error) {
    failures.push({
      provider: '',
      message: error instanceof Error ? error.message : String(error),
    })
  }

  let selected: { provider: string; model: string; reasoningEffort?: string } | undefined
  try {
    const current = services.defaultModel?.currentSelection()
    if (current?.provider !== undefined && current.model !== undefined
      && current.provider !== '' && current.model !== '') {
      selected = {
        provider: current.provider,
        model: current.model,
        ...(current.reasoningEffort === undefined
          ? {}
          : { reasoningEffort: current.reasoningEffort }),
      }
    }
  } catch {
    selected = undefined
  }
  if (selected === undefined) {
    const firstProvider = providers[0]
    const firstModel = firstProvider?.models[0]
    if (firstProvider !== undefined && firstModel !== undefined) {
      selected = { provider: firstProvider.id, model: firstModel.id }
    }
  }

  let presets: readonly StudioAgentPreset[] = []
  let presetDefault: string | undefined
  try {
    presets = await services.presets?.list() ?? []
    presetDefault = services.presets?.defaultId
  } catch {
    presets = []
  }

  return {
    default: selected ?? { provider: '', model: '' },
    providers,
    failures,
    presets: {
      ...(presetDefault === undefined ? {} : { default: presetDefault }),
      items: presets.map(preset => ({
        id: preset.id,
        ...(preset.name === undefined ? {} : { name: preset.name }),
        ...(preset.description === undefined ? {} : { description: preset.description }),
        ...(preset.broken === undefined ? {} : { broken: preset.broken }),
      })),
    },
  }
}
