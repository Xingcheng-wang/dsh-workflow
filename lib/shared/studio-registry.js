import { parseBranches, parseFormFields, } from './studio.js';
import { toolNodeType } from './studio-tools.js';
export const CATEGORY_ORDER = ['source', 'control', 'action'];
export const CATEGORY_META = {
    source: {
        id: 'source',
        label: '信源',
        eyebrow: 'Source',
        description: '手动、定时、事件，或文件与接口',
        accent: 'var(--tf-run-await)',
    },
    control: {
        id: 'control',
        label: '控制',
        eyebrow: 'Control',
        description: '顺序、分支、等待与结束',
        accent: 'var(--tf-steel)',
    },
    action: {
        id: 'action',
        label: '动作',
        eyebrow: 'Action',
        description: '人来处理，或由系统执行',
        accent: 'var(--tf-moss)',
    },
};
const COUNTRY_OPTIONS = [
    { value: '韩国', label: '韩国' },
    { value: '日本', label: '日本' },
    { value: '东南亚', label: '东南亚' },
    { value: '其他', label: '其他' },
];
const INQUIRY_FORM = [
    { key: 'customer', label: '客户名称', type: 'text', required: true, placeholder: '例如：HANJIN TRADING' },
    { key: 'market', label: '目标市场', type: 'select', required: true, options: COUNTRY_OPTIONS },
    { key: 'product', label: '产品', type: 'text', required: true, placeholder: '品名 / 规格 / HS 编码' },
    { key: 'quantity', label: '数量', type: 'number', required: true, placeholder: '例如：1200' },
    { key: 'unit', label: '单位', type: 'text', placeholder: '箱 / 件 / 吨' },
    { key: 'targetPrice', label: '目标价', type: 'text', placeholder: '例如：USD 4.80 / 件' },
    { key: 'deadline', label: '期望交期', type: 'date' },
];
const DOCUMENT_FORM = [
    { key: 'invoiceReady', label: '商业发票', type: 'select', required: true, options: [
            { value: 'ready', label: '已齐备' },
            { value: 'partial', label: '待补充' },
        ] },
    { key: 'packingReady', label: '装箱单', type: 'select', required: true, options: [
            { value: 'ready', label: '已齐备' },
            { value: 'partial', label: '待补充' },
        ] },
    { key: 'customsReady', label: '报关委托书', type: 'select', required: true, options: [
            { value: 'ready', label: '已齐备' },
            { value: 'partial', label: '待补充' },
        ] },
    { key: 'note', label: '单证备注', type: 'textarea' },
];
function field(key, label, type, extra = {}) {
    return { key, label, type, ...extra };
}
const EXCLUSIVE_DEFAULT_BRANCHES = [
    {
        id: 'approved',
        label: '通过',
        field: 'decision',
        operator: 'equals',
        value: 'approved',
    },
    {
        id: 'rejected',
        label: '退回',
        field: 'decision',
        operator: 'equals',
        value: 'rejected',
        isDefault: true,
    },
];
export const NODE_TYPES = [
    {
        id: 'source.manual',
        label: '手动触发',
        category: 'source',
        primitive: 'event',
        mode: 'manual',
        icon: 'play',
        accent: 'var(--tf-run-await)',
        description: '由你在工作台点击「运行」启动流程。',
        defaultTitle: '手动启动',
        fields: [
            field('note', '启动说明', 'textarea', {
                placeholder: '例如：收到客户询盘后，由业务员手动发起。',
            }),
        ],
    },
    {
        id: 'source.schedule',
        label: '定时触发',
        category: 'source',
        primitive: 'event',
        mode: 'schedule',
        icon: 'clock',
        accent: 'var(--tf-run-await)',
        description: '按固定间隔自动启动；同一流程同时只会有一个活动运行。',
        defaultTitle: '定时启动',
        fields: [
            field('everyMinutes', '间隔（分钟）', 'number', {
                required: true,
                defaultValue: 60,
                min: 1,
                max: 10_080,
                help: '宿主每 15 秒检查一次到期时间。',
            }),
            field('enabled', '启用定时', 'boolean', {
                defaultValue: false,
                help: '只有在发布后才会按计划自动启动。',
            }),
            field('note', '备注', 'text'),
        ],
    },
    {
        id: 'source.event',
        label: '内部事件',
        category: 'source',
        primitive: 'event',
        mode: 'event',
        icon: 'bolt',
        accent: 'var(--tf-run-await)',
        description: '由内部系统或 API 以事件键启动流程。',
        defaultTitle: '事件启动',
        fields: [
            field('eventKey', '事件键', 'text', {
                required: true,
                defaultValue: 'order-created',
                placeholder: 'order-created',
            }),
            field('note', '说明', 'text'),
        ],
    },
    {
        id: 'source.sample',
        label: '示例报价数据',
        category: 'source',
        primitive: 'event',
        mode: 'sample',
        icon: 'package',
        accent: 'var(--tf-run-await)',
        description: '生成一组示例货代报价，用于演示择优与反馈；可替换成文件或接口信源。',
        defaultTitle: '示例报价数据',
        fields: [
            field('datasetName', '数据集名称', 'text', { defaultValue: '货代报价示例' }),
            field('note', '说明', 'text'),
        ],
    },
    {
        id: 'source.file',
        label: '文件数据源',
        category: 'source',
        primitive: 'event',
        mode: 'file',
        icon: 'file',
        accent: 'var(--tf-run-await)',
        description: '上传 CSV/JSON 文件，解析成可预览、可下游处理的数据集。',
        defaultTitle: '读取文件',
        fields: [
            field('sourceFile', '数据文件', 'file', {
                required: true,
                help: 'CSV 或 JSON；文件会保存到本机，运行时不依赖浏览器。',
            }),
            field('format', '格式', 'select', {
                defaultValue: 'auto',
                options: [
                    { value: 'auto', label: '自动识别' },
                    { value: 'csv', label: 'CSV' },
                    { value: 'json', label: 'JSON' },
                ],
            }),
            field('delimiter', 'CSV 分隔符', 'text', {
                defaultValue: ',',
                help: '支持 , 或 \\t。',
            }),
            field('hasHeader', '首行是表头', 'boolean', { defaultValue: true }),
            field('maxRows', '最多读取行数', 'number', {
                defaultValue: 50000,
                min: 1,
                max: 100000,
                help: '超出部分会截断，并在数据集上标记。',
            }),
            field('datasetName', '数据集名称', 'text', {
                placeholder: '默认使用文件名',
            }),
        ],
    },
    {
        id: 'source.http',
        label: '接口数据源',
        category: 'source',
        primitive: 'event',
        mode: 'http',
        icon: 'globe',
        accent: 'var(--tf-run-await)',
        description: '从 HTTP 接口拉取 JSON/CSV，并转成数据集。',
        defaultTitle: '拉取接口数据',
        fields: [
            field('url', '数据 URL', 'text', {
                required: true,
                placeholder: 'https://internal.example/data.csv',
                help: '支持 {{config.key}} 和 {{vars.key}} 模板。',
            }),
            field('format', '格式', 'select', {
                defaultValue: 'auto',
                options: [
                    { value: 'auto', label: '自动识别' },
                    { value: 'csv', label: 'CSV' },
                    { value: 'json', label: 'JSON' },
                ],
            }),
            field('delimiter', 'CSV 分隔符', 'text', { defaultValue: ',' }),
            field('hasHeader', '首行是表头', 'boolean', { defaultValue: true }),
            field('maxRows', '最多读取行数', 'number', {
                defaultValue: 50000,
                min: 1,
                max: 100000,
            }),
            field('timeoutSeconds', '超时（秒）', 'number', {
                defaultValue: 20,
                min: 1,
                max: 120,
            }),
            field('datasetName', '数据集名称', 'text', {
                placeholder: '默认使用接口文件名',
            }),
        ],
    },
    {
        id: 'source.dataset',
        label: '已有数据集',
        category: 'source',
        primitive: 'event',
        mode: 'dataset',
        icon: 'package',
        accent: 'var(--tf-run-await)',
        description: '把之前生成的数据集作为本次流程的输入。',
        defaultTitle: '读取数据集',
        fields: [
            field('datasetId', '数据集 ID', 'text', {
                required: true,
                placeholder: 'ds-...',
            }),
            field('note', '说明', 'text'),
        ],
    },
    {
        id: 'control.wait',
        label: '等待事件',
        category: 'control',
        primitive: 'event',
        mode: 'wait',
        icon: 'pause',
        accent: 'var(--tf-kind-wait)',
        description: '暂停在当前节点，等外部事件到达后继续。',
        defaultTitle: '等待事件',
        fields: [
            field('eventKey', '事件键', 'text', {
                required: true,
                defaultValue: 'external-update',
                placeholder: 'booking-confirmed',
            }),
            field('instructions', '等待说明', 'textarea', {
                placeholder: '说明当前在等待谁的什么回传。',
            }),
        ],
    },
    {
        id: 'control.exclusive',
        label: '排他网关',
        category: 'control',
        primitive: 'router',
        mode: 'one',
        icon: 'branch',
        accent: 'var(--tf-steel)',
        description: '评估条件后只走一条分支；没有命中时走默认分支。',
        defaultTitle: '排他判断',
        fields: [
            field('branches', '分支条件', 'branches', {
                required: true,
                defaultValue: EXCLUSIVE_DEFAULT_BRANCHES,
                help: '按顺序评估，只选择第一个命中的分支；默认分支必须放在最后。',
            }),
        ],
    },
    {
        id: 'control.parallel',
        label: '并行网关',
        category: 'control',
        primitive: 'router',
        mode: 'all',
        icon: 'parallel',
        accent: 'var(--tf-steel)',
        description: '一个入口同时推进所有分支；多个入口时等待全部到达再继续。',
        defaultTitle: '并行汇聚',
        fields: [
            field('note', '备注', 'text', {
                placeholder: '例如：报价比较与单证预检同时进行。',
            }),
        ],
    },
    {
        id: 'control.subflow',
        label: '子流程',
        category: 'control',
        primitive: 'call',
        mode: 'once',
        icon: 'subflow',
        accent: 'var(--tf-steel)',
        description: '调用另一个已发布流程，并等待它结束后继续。',
        defaultTitle: '调用子流程',
        available: false,
        fields: [
            field('workflowId', '目标流程', 'text'),
            field('note', '备注', 'text'),
        ],
    },
    {
        id: 'control.foreach',
        label: 'ForEach 循环',
        category: 'control',
        primitive: 'call',
        mode: 'foreach',
        icon: 'repeat',
        accent: 'var(--tf-steel)',
        description: '对列表中的每一项执行子流程；v1 只支持有界集合。',
        defaultTitle: '遍历执行',
        available: false,
        fields: [
            field('collection', '集合表达式', 'text'),
            field('itemKey', '单项变量名', 'text', { defaultValue: 'item' }),
        ],
    },
    {
        id: 'control.end',
        label: '结束',
        category: 'control',
        primitive: 'end',
        mode: 'end',
        icon: 'stop',
        accent: 'var(--tf-muted)',
        description: '结束当前路径；所有活动路径结束后运行完成。',
        defaultTitle: '结束',
        fields: [
            field('outcome', '结果', 'select', {
                defaultValue: 'success',
                options: [
                    { value: 'success', label: '正常结束' },
                    { value: 'failure', label: '标记失败' },
                ],
            }),
            field('note', '结束说明', 'text'),
        ],
    },
    {
        id: 'human.input',
        label: '人工任务',
        category: 'action',
        primitive: 'human',
        mode: 'input',
        icon: 'user',
        accent: 'var(--tf-kind-human)',
        description: '进入人工收件箱，填写表单后继续。',
        defaultTitle: '人工登记',
        fields: [
            field('instructions', '任务说明', 'textarea', {
                placeholder: '告诉处理人需要核对或填写什么。',
            }),
            field('formFields', '表单字段', 'form'),
            field('noteLabel', '备注标签', 'text', { defaultValue: '补充说明' }),
        ],
    },
    {
        id: 'human.approval',
        label: '人工审批',
        category: 'action',
        primitive: 'human',
        mode: 'approval',
        icon: 'check',
        accent: 'var(--tf-kind-human)',
        description: '进入人工收件箱，通过或退回，并输出 decision。',
        defaultTitle: '人工审批',
        fields: [
            field('instructions', '审批说明', 'textarea', {
                placeholder: '说明审批依据、阈值或需要重点核对的内容。',
            }),
            field('approveLabel', '通过按钮', 'text', { defaultValue: '通过' }),
            field('rejectLabel', '退回按钮', 'text', { defaultValue: '退回' }),
        ],
    },
    {
        id: 'agent.task',
        label: 'Agent 执行',
        category: 'action',
        primitive: 'agent',
        mode: 'task',
        icon: 'spark',
        accent: 'var(--tf-kind-agent)',
        description: '由 Agent 处理一个任务；当前版本使用本地模拟适配器。',
        defaultTitle: 'Agent 任务',
        fields: [
            field('prompt', '任务提示词', 'textarea', {
                required: true,
                placeholder: '描述 Agent 要做什么、输出什么。',
            }),
            field('note', '备注', 'text'),
        ],
    },
    {
        id: 'action.log',
        label: '记录动作',
        category: 'action',
        primitive: 'action',
        mode: 'log',
        icon: 'zap',
        accent: 'var(--tf-kind-auto)',
        description: '向运行日志写入一条记录，不产生外部副作用。',
        defaultTitle: '记录',
        fields: [
            field('message', '日志内容', 'text', {
                required: true,
                placeholder: '例如：已生成出运计划。',
            }),
            field('level', '级别', 'select', {
                defaultValue: 'info',
                options: [
                    { value: 'info', label: '信息' },
                    { value: 'warn', label: '提醒' },
                ],
            }),
        ],
    },
    {
        id: 'action.http',
        label: 'HTTP 动作',
        category: 'action',
        primitive: 'action',
        mode: 'http',
        icon: 'globe',
        accent: 'var(--tf-kind-auto)',
        description: '发送一次 HTTP 请求；默认试运行，不产生外部调用。',
        defaultTitle: 'HTTP 动作',
        fields: [
            field('method', '方法', 'select', {
                defaultValue: 'POST',
                options: [
                    { value: 'GET', label: 'GET' },
                    { value: 'POST', label: 'POST' },
                    { value: 'PUT', label: 'PUT' },
                    { value: 'PATCH', label: 'PATCH' },
                    { value: 'DELETE', label: 'DELETE' },
                ],
            }),
            field('url', 'URL', 'text', {
                required: true,
                placeholder: 'https://internal.example/api',
                help: '支持 {{config.key}} / {{vars.key}} 模板。',
            }),
            field('body', '请求体（JSON）', 'textarea'),
            field('dryRun', '试运行', 'boolean', {
                defaultValue: true,
                help: '关闭后才会真正发送请求。',
            }),
            field('timeoutSeconds', '超时（秒）', 'number', { defaultValue: 15, min: 1, max: 120 }),
        ],
    },
    {
        id: 'action.set',
        label: '设置变量',
        category: 'action',
        primitive: 'action',
        mode: 'set',
        icon: 'zap',
        accent: 'var(--tf-kind-auto)',
        description: '把模板结果写入运行变量，供后续节点引用。',
        defaultTitle: '设置变量',
        fields: [
            field('name', '变量名', 'text', {
                required: true,
                placeholder: 'customerCode',
            }),
            field('value', '值/模板', 'textarea', {
                required: true,
                placeholder: '{{config.defaultMarket}} / {{input.customer}}',
            }),
        ],
    },
    {
        id: 'action.export',
        label: '导出数据集',
        category: 'action',
        primitive: 'action',
        mode: 'export',
        icon: 'package',
        accent: 'var(--tf-kind-auto)',
        description: '把上游数据集导出为 CSV/JSON 固定产物。',
        defaultTitle: '导出数据',
        fields: [
            field('format', '格式', 'select', {
                defaultValue: 'csv',
                options: [
                    { value: 'csv', label: 'CSV' },
                    { value: 'json', label: 'JSON' },
                ],
            }),
            field('fileName', '文件名', 'text', {
                defaultValue: 'dataset.csv',
                placeholder: 'customers.csv',
            }),
        ],
    },
    {
        id: 'action.optimize',
        label: '物流方案择优',
        category: 'action',
        primitive: 'action',
        mode: 'optimize',
        icon: 'branch',
        accent: 'var(--tf-kind-auto)',
        description: '按成本、时效、可靠性权重，从报价数据集中选出性价比最高的方案。',
        defaultTitle: '物流方案择优',
        fields: [
            field('costWeight', '成本权重', 'number', { defaultValue: 0.5, min: 0, max: 1 }),
            field('transitWeight', '时效权重', 'number', { defaultValue: 0.3, min: 0, max: 1 }),
            field('reliabilityWeight', '可靠性权重', 'number', { defaultValue: 0.2, min: 0, max: 1 }),
        ],
    },
    {
        id: 'action.recheck',
        label: '最优性复核',
        category: 'action',
        primitive: 'action',
        mode: 'recheck',
        icon: 'search',
        accent: 'var(--tf-kind-auto)',
        description: '信息变动后重新评分，反馈当前方案是否仍是最优。',
        defaultTitle: '复核最优方案',
        fields: [
            field('simulateChange', '模拟信息变动', 'boolean', {
                defaultValue: false,
                help: '开启后会对非当前方案模拟降价，用于演示反馈分支。',
            }),
            field('changePercent', '模拟降价幅度（%）', 'number', {
                defaultValue: 12,
                min: 0,
                max: 80,
            }),
        ],
    },
    {
        id: 'trade.review',
        label: '外贸·物流复盘',
        category: 'action',
        primitive: 'human',
        mode: 'input',
        icon: 'check',
        accent: 'var(--tf-kind-human)',
        description: '物流结束后登记实际费用、时效和异常，形成复盘记录。',
        defaultTitle: '物流复盘',
        trade: true,
        fields: [
            field('instructions', '任务说明', 'textarea', {
                defaultValue: '记录本次物流的实际费用、时效、异常与承运人表现，作为下次择优依据。',
            }),
            field('formFields', '表单字段', 'form', {
                defaultValue: [
                    { key: 'actualFreight', label: '实际海运费', type: 'text', required: true },
                    { key: 'actualTransitDays', label: '实际运输天数', type: 'number', required: true },
                    { key: 'delayReason', label: '延误/异常原因', type: 'textarea' },
                    { key: 'carrierRating', label: '承运人评分', type: 'select', options: [
                            { value: 'A', label: 'A · 优秀' },
                            { value: 'B', label: 'B · 正常' },
                            { value: 'C', label: 'C · 需改进' },
                        ] },
                    { key: 'reviewNotes', label: '复盘备注', type: 'textarea' },
                ],
            }),
            field('noteLabel', '备注标签', 'text', { defaultValue: '复盘备注' }),
        ],
    },
    {
        id: 'trade.booking',
        label: '外贸·订舱确认',
        category: 'control',
        primitive: 'event',
        mode: 'wait',
        icon: 'package',
        accent: 'var(--tf-kind-wait)',
        description: '等待货代或承运人回传订舱确认（S/O 号）后继续。',
        defaultTitle: '等待订舱确认',
        trade: true,
        fields: [
            field('eventKey', '确认事件键', 'text', {
                required: true,
                defaultValue: 'booking-confirmed',
            }),
            field('instructions', '等待说明', 'textarea', {
                defaultValue: '等待货代或承运人回传订舱确认（S/O 号）。可在运行面板模拟事件到达。',
            }),
        ],
    },
    {
        id: 'trade.tracking',
        label: '外贸·船位追踪',
        category: 'control',
        primitive: 'event',
        mode: 'wait',
        icon: 'ship',
        accent: 'var(--tf-kind-wait)',
        description: '等待承运人系统回传船位事件，不猜测航线与状态。',
        defaultTitle: '等待船位回传',
        trade: true,
        fields: [
            field('eventKey', '船位事件键', 'text', {
                required: true,
                defaultValue: 'tracking-update',
            }),
            field('instructions', '等待说明', 'textarea', {
                defaultValue: '接入承运人内部系统后，由爬虫或接口回传船位；未回传时不显示推测状态。',
            }),
        ],
    },
    {
        id: 'trade.inquiry',
        label: '外贸·询盘登记',
        category: 'action',
        primitive: 'human',
        mode: 'input',
        icon: 'file',
        accent: 'var(--tf-kind-human)',
        description: '把客户询盘登记为结构化记录，供后续报价与单证使用。',
        defaultTitle: '询盘登记',
        trade: true,
        fields: [
            field('instructions', '任务说明', 'textarea', {
                defaultValue: '核对客户询盘，登记产品、数量、目标价与交期。',
            }),
            field('formFields', '表单字段', 'form', {
                defaultValue: INQUIRY_FORM,
            }),
            field('noteLabel', '备注标签', 'text', { defaultValue: '询盘备注' }),
        ],
    },
    {
        id: 'trade.quote',
        label: '外贸·报价比较',
        category: 'action',
        primitive: 'agent',
        mode: 'quote',
        icon: 'spark',
        accent: 'var(--tf-kind-agent)',
        description: '汇总货代报价并给出推荐；当前用模拟数据演示。',
        defaultTitle: '货代报价比较',
        trade: true,
        fields: [
            field('prompt', '比较要求', 'textarea', {
                defaultValue: '根据询盘数量与交期，比较三家货代的海运报价、时效与附加费，输出推荐方案。',
            }),
            field('candidateCount', '候选货代数', 'number', { defaultValue: 3, min: 2, max: 5 }),
        ],
    },
    {
        id: 'trade.approval',
        label: '外贸·报价审批',
        category: 'action',
        primitive: 'human',
        mode: 'approval',
        icon: 'check',
        accent: 'var(--tf-kind-human)',
        description: '由业务负责人审批报价与货代方案，输出通过或退回。',
        defaultTitle: '报价审批',
        trade: true,
        fields: [
            field('instructions', '审批说明', 'textarea', {
                defaultValue: '核对报价毛利、海运费与交期。通过后进入订舱；退回则转异常处理。',
            }),
            field('approveLabel', '通过按钮', 'text', { defaultValue: '批准报价' }),
            field('rejectLabel', '退回按钮', 'text', { defaultValue: '退回修改' }),
        ],
    },
    {
        id: 'trade.documents',
        label: '外贸·单证收集',
        category: 'action',
        primitive: 'human',
        mode: 'input',
        icon: 'file',
        accent: 'var(--tf-kind-human)',
        description: '登记商业发票、装箱单与报关委托书的齐备情况。',
        defaultTitle: '单证收集',
        trade: true,
        fields: [
            field('instructions', '任务说明', 'textarea', {
                defaultValue: '核对订舱前单证是否齐备，并记录缺失项。',
            }),
            field('formFields', '表单字段', 'form', {
                defaultValue: DOCUMENT_FORM,
            }),
            field('noteLabel', '备注标签', 'text', { defaultValue: '单证备注' }),
        ],
    },
    {
        id: 'trade.shipment',
        label: '外贸·出运登记',
        category: 'action',
        primitive: 'action',
        mode: 'log',
        icon: 'ship',
        accent: 'var(--tf-kind-auto)',
        description: '写入出运登记日志；真实舱单与承运人回写需另行接入。',
        defaultTitle: '出运登记',
        trade: true,
        fields: [
            field('message', '登记内容', 'text', {
                required: true,
                defaultValue: '出运登记已写入运行日志；真实订舱与舱单回写需接入承运人系统。',
            }),
            field('level', '级别', 'select', {
                defaultValue: 'info',
                options: [
                    { value: 'info', label: '信息' },
                    { value: 'warn', label: '提醒' },
                ],
            }),
        ],
    },
    {
        id: 'trade.exception',
        label: '外贸·异常处理',
        category: 'action',
        primitive: 'human',
        mode: 'input',
        icon: 'alert',
        accent: 'var(--tf-kind-human)',
        description: '报价被退回后，由业务员记录原因与下一步处理。',
        defaultTitle: '异常处理',
        trade: true,
        fields: [
            field('instructions', '任务说明', 'textarea', {
                defaultValue: '记录退回原因，补充或调整报价后再决定是否重新提交。',
            }),
            field('formFields', '表单字段', 'form', {
                defaultValue: [
                    { key: 'reason', label: '退回原因', type: 'textarea', required: true },
                    { key: 'nextAction', label: '下一步', type: 'text', required: true },
                ],
            }),
            field('noteLabel', '备注标签', 'text', { defaultValue: '处理备注' }),
        ],
    },
];
const TYPE_MAP = new Map(NODE_TYPES.map(type => [type.id, type]));
const LEGACY_TYPE_ALIASES = {
    'trigger.manual': 'source.manual',
    'trigger.schedule': 'source.schedule',
    'trigger.event': 'source.event',
};
export function findNodeType(typeId) {
    return TYPE_MAP.get(typeId) ?? TYPE_MAP.get(LEGACY_TYPE_ALIASES[typeId] ?? '');
}
export function nodeTypesForCategory(category) {
    return NODE_TYPES.filter(type => type.category === category);
}
function cloneDefault(value) {
    if (value === undefined)
        return undefined;
    return JSON.parse(JSON.stringify(value));
}
export function defaultFieldsFor(type) {
    const fields = {};
    for (const definition of type.fields) {
        if (definition.defaultValue !== undefined) {
            fields[definition.key] = cloneDefault(definition.defaultValue);
            continue;
        }
        switch (definition.type) {
            case 'number':
                fields[definition.key] = definition.min ?? 0;
                break;
            case 'boolean':
                fields[definition.key] = false;
                break;
            case 'select':
                fields[definition.key] = definition.options?.[0]?.value ?? '';
                break;
            case 'file':
                fields[definition.key] = null;
                break;
            case 'form':
            case 'branches':
                fields[definition.key] = [];
                break;
            default:
                fields[definition.key] = '';
        }
    }
    return fields;
}
export function createNode(typeId, id, position, options = {}) {
    const type = findNodeType(typeId);
    if (type === undefined)
        throw new Error(`unknown node type: ${typeId}`);
    return {
        id,
        typeId,
        title: options.title?.trim() || type.defaultTitle,
        description: options.description ?? '',
        position: { x: Math.round(position.x), y: Math.round(position.y) },
        fields: {
            ...defaultFieldsFor(type),
            ...(options.fields ?? {}),
        },
    };
}
export function nodeTypeOf(node) {
    if (node.tool !== undefined)
        return toolNodeType(node.tool);
    return findNodeType(node.typeId);
}
export function branchPortId(branchId) {
    return `branch:${branchId}`;
}
export function portsForNode(node) {
    const type = nodeTypeOf(node);
    if (type === undefined)
        return { inputs: [], outputs: [] };
    const inputs = type.category === 'source'
        ? []
        : [{ id: 'in', label: '进入', kind: 'in' }];
    if (type.primitive === 'end')
        return { inputs, outputs: [] };
    if (type.id === 'control.exclusive') {
        const branches = parseBranches(node.fields.branches);
        return {
            inputs,
            outputs: branches.map(branch => ({
                id: branchPortId(branch.id),
                label: branch.label,
                kind: 'out',
            })),
        };
    }
    return { inputs, outputs: [{ id: 'out', label: '下一步', kind: 'out' }] };
}
export function summarizeNode(node) {
    const type = nodeTypeOf(node);
    if (type === undefined)
        return '未知节点';
    const fields = node.fields;
    switch (type.id) {
        case 'source.manual':
        case 'trigger.manual':
            return '由你手动启动';
        case 'source.schedule':
        case 'trigger.schedule': {
            const minutes = Number(fields.everyMinutes);
            const enabled = fields.enabled === true;
            return `每 ${Number.isFinite(minutes) && minutes > 0 ? minutes : 60} 分钟${enabled ? '' : ' · 未启用'}`;
        }
        case 'source.event':
        case 'trigger.event':
            return `事件「${String(fields.eventKey ?? '') || '未设置'}」`;
        case 'source.sample':
            return '示例货代报价数据';
        case 'source.file': {
            const file = fields.sourceFile;
            return typeof file?.fileName === 'string' && file.fileName !== '' ? `文件：${file.fileName}` : '尚未选择文件';
        }
        case 'source.http':
            return `拉取 ${String(fields.url ?? '') || '未设置 URL'}`;
        case 'source.dataset':
            return `数据集 ${String(fields.datasetId ?? '') || '未选择'}`;
        case 'control.wait':
        case 'trade.booking':
        case 'trade.tracking':
            return `等待「${String(fields.eventKey ?? '') || '未设置'}」`;
        case 'control.exclusive': {
            const branches = parseBranches(fields.branches);
            return `${branches.length} 条分支 · 只走一条`;
        }
        case 'control.parallel':
            return '所有分支并行推进';
        case 'control.subflow':
        case 'control.foreach':
            return '下一阶段开放';
        case 'control.end':
            return fields.outcome === 'failure' ? '标记失败并结束' : '正常结束';
        case 'human.input':
        case 'trade.inquiry':
        case 'trade.documents':
        case 'trade.exception': {
            const form = parseFormFields(fields.formFields);
            return form.length > 0 ? `${form.length} 项表单 · 等待人工` : '等待人工填写';
        }
        case 'human.approval':
        case 'trade.approval':
            return '等待人工通过或退回';
        case 'agent.task':
        case 'trade.quote': {
            const prompt = typeof fields.prompt === 'string' ? fields.prompt.trim() : '';
            return prompt === '' ? 'Agent 任务' : prompt.slice(0, 46) + (prompt.length > 46 ? '…' : '');
        }
        case 'action.log':
        case 'trade.shipment': {
            const message = typeof fields.message === 'string' ? fields.message.trim() : '';
            return message === '' ? '写入运行日志' : message.slice(0, 46) + (message.length > 46 ? '…' : '');
        }
        case 'action.optimize':
            return '按成本/时效/可靠性择优';
        case 'action.recheck':
            return fields.simulateChange === true ? '模拟信息变动并复核' : '复核当前最优方案';
        case 'trade.review':
            return '物流复盘登记';
        case 'action.set':
            return `设置变量 ${String(fields.name ?? '')} = ${String(fields.value ?? '').slice(0, 40)}`;
        case 'action.export':
            return `导出 ${String(fields.format ?? 'csv').toUpperCase()}：${String(fields.fileName ?? 'dataset')}`;
        case 'action.http': {
            const method = String(fields.method ?? 'GET');
            const url = String(fields.url ?? '').trim();
            return `${method} ${url || '未填写 URL'}${fields.dryRun === true ? ' · 试运行' : ''}`;
        }
        default:
            return type.description;
    }
}
export function layoutNodesStructured(nodes, edges) {
    const index = new Map(nodes.map((node, position) => [node.id, position]));
    const incoming = new Map(nodes.map(node => [node.id, []]));
    const outgoing = new Map(nodes.map(node => [node.id, []]));
    for (const edge of edges) {
        if (!incoming.has(edge.to) || !outgoing.has(edge.from))
            continue;
        incoming.get(edge.to)?.push(edge.from);
        outgoing.get(edge.from)?.push(edge.to);
    }
    const indegree = new Map(nodes.map(node => [node.id, incoming.get(node.id)?.length ?? 0]));
    const queue = nodes
        .filter(node => (indegree.get(node.id) ?? 0) === 0)
        .map(node => node.id);
    const order = [];
    while (queue.length > 0) {
        queue.sort((left, right) => (index.get(left) ?? 0) - (index.get(right) ?? 0));
        const id = queue.shift();
        order.push(id);
        for (const next of outgoing.get(id) ?? []) {
            const remaining = (indegree.get(next) ?? 0) - 1;
            indegree.set(next, remaining);
            if (remaining === 0)
                queue.push(next);
        }
    }
    for (const node of nodes) {
        if (!order.includes(node.id))
            order.push(node.id);
    }
    const rank = new Map();
    for (const id of order) {
        const predecessors = incoming.get(id) ?? [];
        rank.set(id, predecessors.length === 0
            ? 0
            : Math.max(...predecessors.map(previous => rank.get(previous) ?? 0)) + 1);
    }
    const groups = new Map();
    for (const node of nodes) {
        const level = rank.get(node.id) ?? 0;
        const group = groups.get(level) ?? [];
        group.push(node);
        groups.set(level, group);
    }
    for (const group of groups.values()) {
        group.sort((left, right) => {
            const leftBarycenter = averagePredecessorIndex(left.id, incoming, index);
            const rightBarycenter = averagePredecessorIndex(right.id, incoming, index);
            return leftBarycenter - rightBarycenter
                || (index.get(left.id) ?? 0) - (index.get(right.id) ?? 0);
        });
    }
    const maxRank = Math.max(0, ...groups.keys());
    const maxCount = Math.max(1, ...[...groups.values()].map(group => group.length));
    const columnGap = 300;
    const branchGap = 170;
    const padding = 80;
    const centerY = padding + (maxCount - 1) * branchGap / 2;
    const positions = new Map();
    for (let level = 0; level <= maxRank; level += 1) {
        const group = groups.get(level) ?? [];
        const stackHeight = (group.length - 1) * branchGap;
        group.forEach((node, stackIndex) => {
            positions.set(node.id, {
                x: level * columnGap,
                y: Math.round(centerY - stackHeight / 2 + stackIndex * branchGap),
            });
        });
    }
    return nodes.map(node => ({
        ...node,
        position: positions.get(node.id) ?? node.position,
    }));
}
function averagePredecessorIndex(id, incoming, index) {
    const predecessors = incoming.get(id) ?? [];
    if (predecessors.length === 0)
        return -1;
    return predecessors.reduce((sum, previous) => sum + (index.get(previous) ?? 0), 0)
        / predecessors.length;
}
export const layoutNodesCompact = layoutNodesStructured;
export function createStarterGraph() {
    const nodes = [
        createNode('source.manual', 'n-trigger', { x: 0, y: 0 }),
        createNode('control.end', 'n-end', { x: 0, y: 0 }),
    ];
    const edges = [
        { id: 'e-start', from: 'n-trigger', to: 'n-end', fromPort: 'out' },
    ];
    return { nodes: layoutNodesCompact(nodes, edges), edges };
}
export function createDemoWorkflowInput() {
    const nodes = [
        createNode('source.manual', 'n-trigger', { x: 0, y: 240 }, {
            fields: { note: '业务员收到韩国客户询盘后手动启动。' },
        }),
        createNode('trade.inquiry', 'n-inquiry', { x: 260, y: 240 }),
        createNode('control.parallel', 'n-split', { x: 540, y: 240 }, {
            fields: { note: '报价比较与单证预检同时进行。' },
        }),
        createNode('trade.quote', 'n-quotes', { x: 820, y: 60 }),
        createNode('action.log', 'n-docs', { x: 820, y: 400 }, {
            title: '单证预检提醒',
            description: '记录一条订舱前单证预检日志；不替代真实单证审核。',
            fields: { message: '订舱前单证预检：请核对商业发票、装箱单与报关委托书。', level: 'info' },
        }),
        createNode('control.parallel', 'n-join', { x: 1100, y: 240 }, {
            title: '并行汇聚',
            fields: { note: '等待报价与单证预检两条路径都完成。' },
        }),
        createNode('trade.approval', 'n-approval', { x: 1380, y: 240 }),
        createNode('control.exclusive', 'n-gate', { x: 1660, y: 240 }, {
            fields: {
                branches: EXCLUSIVE_DEFAULT_BRANCHES,
            },
        }),
        createNode('trade.booking', 'n-booking', { x: 1940, y: 60 }),
        createNode('trade.shipment', 'n-ship', { x: 2220, y: 60 }),
        createNode('control.end', 'n-end', { x: 2500, y: 60 }, {
            title: '流程完成',
        }),
        createNode('trade.exception', 'n-exception', { x: 1940, y: 430 }),
        createNode('control.end', 'n-end-rejected', { x: 2220, y: 430 }, {
            title: '退回处理结束',
            fields: { outcome: 'success', note: '报价退回后已登记异常处理。' },
        }),
    ];
    const edges = [
        { id: 'e-1', from: 'n-trigger', to: 'n-inquiry', fromPort: 'out' },
        { id: 'e-2', from: 'n-inquiry', to: 'n-split', fromPort: 'out' },
        { id: 'e-3', from: 'n-split', to: 'n-quotes', fromPort: 'out' },
        { id: 'e-4', from: 'n-split', to: 'n-docs', fromPort: 'out' },
        { id: 'e-5', from: 'n-quotes', to: 'n-join', fromPort: 'out' },
        { id: 'e-6', from: 'n-docs', to: 'n-join', fromPort: 'out' },
        { id: 'e-7', from: 'n-join', to: 'n-approval', fromPort: 'out' },
        { id: 'e-8', from: 'n-approval', to: 'n-gate', fromPort: 'out' },
        { id: 'e-9', from: 'n-gate', to: 'n-booking', fromPort: branchPortId('approved') },
        { id: 'e-10', from: 'n-booking', to: 'n-ship', fromPort: 'out' },
        { id: 'e-11', from: 'n-ship', to: 'n-end', fromPort: 'out' },
        { id: 'e-12', from: 'n-gate', to: 'n-exception', fromPort: branchPortId('rejected') },
        { id: 'e-13', from: 'n-exception', to: 'n-end-rejected', fromPort: 'out' },
    ];
    return {
        name: '中韩贸易 · 询盘到出运',
        description: '一条可运行的演示流程：人工登记询盘，并行完成报价比较与单证预检，审批后由排他网关分流，等待订舱确认再出运。',
        nodes: layoutNodesCompact(nodes, edges),
        edges,
    };
}
export function createLogisticsWorkflowInput() {
    const nodes = [
        createNode('source.sample', 'src-quotes', { x: 0, y: 0 }, {
            title: '货代报价数据',
            fields: { datasetName: '货代报价 · 2026-12' },
        }),
        createNode('action.optimize', 'opt-best', { x: 0, y: 0 }, {
            title: '选择最优物流方案',
            description: '按成本 50%、时效 30%、可靠性 20% 评分。',
        }),
        createNode('action.recheck', 'opt-recheck', { x: 0, y: 0 }, {
            title: '信息变动复核',
            description: '新报价到达后重新评分，判断当前方案是否仍最优。',
            fields: { simulateChange: false, changePercent: 12 },
        }),
        createNode('control.exclusive', 'gate-feedback', { x: 0, y: 0 }, {
            title: '方案是否仍最优',
            fields: {
                branches: [
                    { id: 'stable', label: '仍最优', field: 'stillBest', operator: 'equals', value: 'true' },
                    { id: 'changed', label: '需更新', field: 'stillBest', operator: 'equals', value: 'false', isDefault: true },
                ],
            },
        }),
        createNode('trade.approval', 'approve-plan', { x: 0, y: 0 }, {
            title: '物流方案确认',
            fields: {
                instructions: '核对推荐方案的成本、时效和可靠性，确认后进入物流监督。',
                approveLabel: '确认方案',
                rejectLabel: '退回重选',
            },
        }),
        createNode('trade.tracking', 'track-departure', { x: 0, y: 0 }, {
            title: '监督开船',
            description: '等待承运人回传开船事件，不做推测。',
            fields: { eventKey: 'vessel-departed', instructions: '等待承运人回传实际开船时间与船名。' },
        }),
        createNode('trade.tracking', 'track-arrival', { x: 0, y: 0 }, {
            title: '监督到港',
            description: '等待承运人回传到港/异常事件。',
            fields: { eventKey: 'vessel-arrived', instructions: '等待承运人回传实际到港时间与异常。' },
        }),
        createNode('trade.review', 'review-logistics', { x: 0, y: 0 }),
        createNode('action.export', 'export-review', { x: 0, y: 0 }, {
            title: '导出复盘产物',
            fields: { format: 'json', fileName: 'logistics-review.json', includeContext: true },
        }),
        createNode('control.end', 'end-complete', { x: 0, y: 0 }, {
            title: '复盘完成',
        }),
        createNode('human.input', 'update-plan', { x: 0, y: 0 }, {
            title: '更新物流方案',
            description: '信息变动导致原方案不再最优，记录调整动作。',
            fields: {
                instructions: '复核新报价，记录方案调整原因与新的候选方案。',
                formFields: [
                    { key: 'changedForwarder', label: '新承运人', type: 'text', required: true },
                    { key: 'changeReason', label: '变动原因', type: 'textarea', required: true },
                    { key: 'nextAction', label: '下一步', type: 'text', required: true },
                ],
                noteLabel: '调整备注',
            },
        }),
        createNode('control.end', 'end-changed', { x: 0, y: 0 }, {
            title: '等待重新评估',
            fields: { outcome: 'success', note: '方案已记录，等待下一轮信息与评估。' },
        }),
    ];
    const edges = [
        { id: 'le-1', from: 'src-quotes', to: 'opt-best', fromPort: 'out' },
        { id: 'le-2', from: 'opt-best', to: 'opt-recheck', fromPort: 'out' },
        { id: 'le-3', from: 'opt-recheck', to: 'gate-feedback', fromPort: 'out' },
        { id: 'le-4', from: 'gate-feedback', to: 'approve-plan', fromPort: branchPortId('stable') },
        { id: 'le-5', from: 'approve-plan', to: 'track-departure', fromPort: 'out' },
        { id: 'le-6', from: 'track-departure', to: 'track-arrival', fromPort: 'out' },
        { id: 'le-6b', from: 'track-arrival', to: 'review-logistics', fromPort: 'out' },
        { id: 'le-7', from: 'review-logistics', to: 'export-review', fromPort: 'out' },
        { id: 'le-8', from: 'export-review', to: 'end-complete', fromPort: 'out' },
        { id: 'le-9', from: 'gate-feedback', to: 'update-plan', fromPort: branchPortId('changed') },
        { id: 'le-10', from: 'update-plan', to: 'end-changed', fromPort: 'out' },
    ];
    return {
        name: '外贸物流择优与复盘',
        description: '信源读取大量货代报价 → 按成本/时效/可靠性择优 → 信息变动复核反馈 → 方案确认 → 物流监督 → 复盘导出。',
        nodes: layoutNodesStructured(nodes, edges),
        edges,
    };
}
