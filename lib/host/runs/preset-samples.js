function day(now, offset) {
    return new Date(now.getTime() + offset * 24 * 60 * 60 * 1000).toISOString();
}
export function samplePresetPayload(presetId, context) {
    const origin = context.run.definition.lane.origin || '深圳';
    const destination = context.run.definition.lane.destination || '釜山';
    const note = '模拟执行生成，可补充为真实业务记录';
    switch (presetId) {
        case 'quote':
            return {
                forwarder: '模拟货代 · 釜山快航',
                carrier: '中韩快线',
                price: 680,
                currency: 'USD',
                route: `${origin} → ${destination}`,
                schedule: '每周三 / 周六',
                transitDays: 4,
                destinationFee: 120,
                validUntil: day(context.now, 7).slice(0, 10),
                note,
            };
        case 'contact':
            return {
                name: '金敏',
                company: '釜山快航',
                routes: `${origin} → ${destination}`,
                status: 'contacted',
                note,
            };
        case 'timeline':
            return {
                status: 'quoted',
                nextAction: '确认目的港费用与舱位',
                remindAt: day(context.now, 1),
                note,
            };
        case 'document':
            return {
                items: [
                    { id: 'invoice', checked: true },
                    { id: 'packing', checked: true },
                    { id: 'booking', checked: true },
                    { id: 'customs', checked: false },
                ],
                note,
            };
    }
}
