export async function loadStudioModelCatalog(services) {
    const llm = services.llm;
    const failures = [];
    if (llm === undefined) {
        return {
            default: { provider: '', model: '' },
            providers: [],
            failures: [{ provider: '', message: '模型服务不可用' }],
            presets: { items: [] },
        };
    }
    let providers = [];
    try {
        providers = (await Promise.all(llm.listProviders().map(async (provider) => {
            try {
                const models = await llm.listModels(provider.id);
                const entries = await Promise.all(models.map(async (model) => {
                    let reasoning;
                    if (llm.resolveModelInfo !== undefined) {
                        try {
                            const info = await llm.resolveModelInfo(provider.id, model.id);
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
                                };
                            }
                        }
                        catch {
                            // Model metadata is advisory; keep the model in the catalog.
                        }
                    }
                    return {
                        id: model.id,
                        name: model.name,
                        ...(model.description === undefined ? {} : { description: model.description }),
                        ...(reasoning === undefined ? {} : { reasoning }),
                    };
                }));
                return {
                    id: provider.id,
                    name: provider.name,
                    models: entries,
                };
            }
            catch (error) {
                failures.push({
                    provider: provider.id,
                    message: error instanceof Error ? error.message : String(error),
                });
                return { id: provider.id, name: provider.name, models: [] };
            }
        }))).filter(provider => provider.models.length > 0);
    }
    catch (error) {
        failures.push({
            provider: '',
            message: error instanceof Error ? error.message : String(error),
        });
    }
    let selected;
    try {
        const current = services.defaultModel?.currentSelection();
        if (current?.provider !== undefined && current.model !== undefined
            && current.provider !== '' && current.model !== '') {
            selected = {
                provider: current.provider,
                model: current.model,
                ...(current.reasoningEffort === undefined
                    ? {}
                    : { reasoningEffort: current.reasoningEffort }),
            };
        }
    }
    catch {
        selected = undefined;
    }
    if (selected === undefined) {
        const firstProvider = providers[0];
        const firstModel = firstProvider?.models[0];
        if (firstProvider !== undefined && firstModel !== undefined) {
            selected = { provider: firstProvider.id, model: firstModel.id };
        }
    }
    let presets = [];
    let presetDefault;
    try {
        presets = await services.presets?.list() ?? [];
        presetDefault = services.presets?.defaultId;
    }
    catch {
        presets = [];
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
    };
}
