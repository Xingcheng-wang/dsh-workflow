import { normalizeCustomTool } from './studio-tools.js';
const TRADE_TOOL_SEEDS = [
    {
        id: 'trade-forwarder-inquiry',
        name: '货代询价',
        description: '向货代系统发起询价。默认试运行；在流程配置中设置 forwarderEndpoint 后才连接真实接口。',
        icon: 'globe',
        handler: 'http',
        parameters: [
            { key: 'customer', label: '客户', type: 'text', required: true },
            { key: 'product', label: '产品', type: 'text', required: true },
            { key: 'quantity', label: '数量', type: 'number', required: true },
            { key: 'destination', label: '目的港', type: 'text', placeholder: '例如：釜山' },
        ],
        messageTemplate: '',
        promptTemplate: '',
        method: 'POST',
        urlTemplate: '{{config.forwarderEndpoint}}',
        bodyTemplate: '{"customer":"{{customer}}","product":"{{product}}","quantity":{{quantity}},"destination":"{{destination}}"}',
        dryRun: true,
    },
    {
        id: 'trade-booking-sync',
        name: '订舱确认回写',
        description: '把订舱确认（S/O 号、船名、ETD）回写到承运人系统。默认试运行。',
        icon: 'package',
        handler: 'http',
        parameters: [
            { key: 'soNumber', label: 'S/O 号', type: 'text', required: true },
            { key: 'vessel', label: '船名', type: 'text' },
            { key: 'etd', label: '预计开船', type: 'date' },
        ],
        messageTemplate: '',
        promptTemplate: '',
        method: 'POST',
        urlTemplate: '{{config.carrierEndpoint}}/bookings',
        bodyTemplate: '{"soNumber":"{{soNumber}}","vessel":"{{vessel}}","etd":"{{etd}}"}',
        dryRun: true,
    },
    {
        id: 'trade-tracking-verify',
        name: '船位回传核验',
        description: '核验承运人系统回传的船位事件；只处理已验证事件，不推测路线或状态。',
        icon: 'clock',
        handler: 'http',
        parameters: [
            { key: 'vessel', label: '船名', type: 'text', required: true },
            { key: 'blNo', label: '提单号', type: 'text', required: true },
            { key: 'event', label: '事件', type: 'select', options: [
                    { value: 'departed', label: '已开船' },
                    { value: 'arrived', label: '已到港' },
                    { value: 'delayed', label: '延误' },
                ], defaultValue: 'departed' },
        ],
        messageTemplate: '',
        promptTemplate: '',
        method: 'POST',
        urlTemplate: '{{config.trackingEndpoint}}/events',
        bodyTemplate: '{"vessel":"{{vessel}}","blNo":"{{blNo}}","event":"{{event}}"}',
        dryRun: true,
    },
    {
        id: 'trade-customer-profile',
        name: '客户档案整理',
        description: '把客户公司、市场、联系人和跟进记录整理成可复用的客户档案摘要。',
        icon: 'user',
        handler: 'agent',
        parameters: [
            { key: 'company', label: '客户公司', type: 'text', required: true },
            { key: 'market', label: '市场', type: 'text', placeholder: '例如：韩国' },
            { key: 'contact', label: '联系人', type: 'text' },
            { key: 'notes', label: '跟进记录', type: 'textarea' },
        ],
        messageTemplate: '',
        promptTemplate: '整理客户档案：公司 {{company}}，市场 {{market}}，联系人 {{contact}}。跟进记录：{{notes}}。输出客户画像、当前阶段和下一步建议。',
        method: 'POST',
        urlTemplate: '',
        bodyTemplate: '',
        dryRun: true,
    },
];
export function createTradeAccountTools(now) {
    return TRADE_TOOL_SEEDS.map(seed => {
        const parsed = normalizeCustomTool({
            ...seed,
            version: 1,
            createdAt: now,
            updatedAt: now,
            trade: true,
            builtin: true,
        });
        if (!parsed.ok) {
            throw new Error(`Invalid trade account tool ${seed.id}: ${parsed.errors.join(', ')}`);
        }
        return parsed.value;
    });
}
