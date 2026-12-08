import { describe, expect, it } from 'vitest'
import { loadStudioModelCatalog } from '../src/host/studio/models.js'

describe('studio model catalog', () => {
  it('lists providers, models and reasoning efforts with the default route', async () => {
    const catalog = await loadStudioModelCatalog({
      defaultModel: {
        currentSelection: () => ({ provider: 'deepseek-official', model: 'deepseek-chat', reasoningEffort: 'high' }),
      },
      presets: {
        defaultId: 'standard',
        list: async () => [
          { id: 'standard', name: 'Standard mode' },
          { id: 'minimal', name: 'Minimal', broken: 'not available' },
        ],
      },
      llm: {
        listProviders: () => [
          { id: 'deepseek-official', name: 'DeepSeek' },
          { id: 'other', name: 'Other' },
        ],
        listModels: async provider => provider === 'deepseek-official'
          ? [{ id: 'deepseek-chat', name: 'DeepSeek Chat', description: 'General chat' }]
          : [{ id: 'other-1', name: 'Other 1' }],
        resolveModelInfo: async (provider, model) => provider === 'deepseek-official' && model === 'deepseek-chat'
          ? {
              reasoning: {
                efforts: [
                  { id: 'off', name: 'Off' },
                  { id: 'high', name: 'High' },
                ],
                defaultEffort: 'high',
              },
            }
          : {},
      },
    })
    expect(catalog.default).toEqual({
      provider: 'deepseek-official',
      model: 'deepseek-chat',
      reasoningEffort: 'high',
    })
    expect(catalog.providers).toHaveLength(2)
    expect(catalog.providers[0]?.models[0]).toMatchObject({
      id: 'deepseek-chat',
      name: 'DeepSeek Chat',
      reasoning: {
        efforts: [{ id: 'off', name: 'Off' }, { id: 'high', name: 'High' }],
        defaultEffort: 'high',
      },
    })
    expect(catalog.failures).toEqual([])
    expect(catalog.presets).toEqual({
      default: 'standard',
      items: [
        { id: 'standard', name: 'Standard mode' },
        { id: 'minimal', name: 'Minimal', broken: 'not available' },
      ],
    })
  })

  it('keeps other providers when one catalog lookup fails', async () => {
    const catalog = await loadStudioModelCatalog({
      defaultModel: { currentSelection: () => undefined },
      llm: {
        listProviders: () => [
          { id: 'bad', name: 'Bad' },
          { id: 'good', name: 'Good' },
        ],
        listModels: async provider => {
          if (provider === 'bad') throw new Error('catalog down')
          return [{ id: 'm1', name: 'Model 1' }]
        },
      },
    })
    expect(catalog.providers.map(provider => provider.id)).toEqual(['good'])
    expect(catalog.default).toEqual({ provider: 'good', model: 'm1' })
    expect(catalog.failures).toEqual([{ provider: 'bad', message: 'catalog down' }])
  })
})
