# 通用工作流工作台升级计划

> 日期：2026-12-07
>
> 状态：待评审
> 目标：在保留现有外贸流程工作台专业质感的前提下，把它升级为一个**注册表驱动、可执行、有人工任务、可分领域扩展**的通用工作流工作台。

---

## 0. 摘要

现有工作台已经具备：

- 可视化流程编辑、版本化发布、草稿/快照
- 人工 / Agent / 外部等待 / 自动工具四种步骤
- 右键与双击空白新建、卡片内联编辑
- 信息收集预设、能力发现与绑定
- 中韩海运地图、计划航线、物流追踪契约
- 专注视图、运行日志、模拟运行、引导与设置

下一阶段不应继续在“四种写死的步骤”上叠功能，而应完成三个转变：

1. **从写死步骤到节点类型注册表**：节点类型、字段、控件、执行器由 schema 定义。
2. **从模拟运行到可执行工作流引擎**：顺序、并行、条件、定时、重试、人工任务、外部事件、子流程。
3. **从外贸专用到核心 + 领域包**：外贸的港口、地图、单证、报价预设放进 `trade` pack，核心保持通用。

这是一次按新格式重做的重大改版：**不背旧流程兼容，也不做 v2 迁移**。现有 UI 资产保留，数据模型从注册表重新开始。

产品侧固定三组：**触发 / 控制 / 执行**；底层 7 个 primitive，详见 5.1.5。外贸节点是领域预设，不是第四组控制逻辑。

参考插件的结论很明确：**借 `dsh-workflow-orchestrator` 的编排台布局和执行语义，借 `dsh-approval-inbox` / `dsh-superagent` 的人工任务语义，借 ComfyUI 的节点注册表和内联控件思想；不要 fork 任何一个第三方插件当底座。**

---

## 1. 参考插件系统分析

### 1.1 总矩阵

| 插件 | 许可 | 最值得借 | 不要照搬 | 落到我们哪里 |
| --- | --- | --- | --- | --- |
| `dsh-workflow-orchestrator` 0.4.0 | MIT | 左侧节点库 + 中间画布 + 右侧属性 + 底部运行日志；顺序/并行/定时/动作/等待；真实 DSH 任务会话；dry-run；自动保存 | 动作是硬编码 switch；判断只有继续/停止；无人工审批；无版本化；无导入导出 | 编排台布局、节点面板、运行日志、真实会话适配器、动作 dry-run |
| `dsh-workflow-canvas` 1.7.5 | MIT | Lead 节点暂停拍板；条件分支与受控回环；节点级模型/推理/角色；右键、Shift+A、自动布局、复盘 | 以多 Agent 对话为中心，不是业务节点；无业务数据模型 | 人工拍板的可视化、条件/回环表达、节点级配置、右键习惯 |
| `dsh-approval-inbox` 0.1.3 | MIT | 审批入队不阻塞；一次性凭据；批准后重试；收件箱/角标/批量；规则；外部 `raise` | 主要面向工具权限审批，不是业务任务表单 | 人工任务收件箱、重试凭据、外部任务投递 |
| `dsh-superagent` | MIT | Policy → Mandate → Ticket → Executor；`person/answer/review/blocked/failed` 阶段；人工复核、暂停、重启恢复、审计 | 面向 GitHub/Feishu 工作流，不是通用画布 | 人工任务状态机、权限/策略版本、审计、恢复 |
| `dsh-approval-preflight` | MIT | 先交计算图、按节点批准“这件事”；批准覆盖声明影响；节点挂起后继续独立分支；节点级审计 | 面向工具权限预检，不是业务数据 | 人工审批节点、审批范围、挂起/继续、审计 |
| `dsh-auto-workflow` | MIT | 持久并发节点图；`human/gate/fanout/join/subworkflow`；enqueue/decide/control；恢复 | 看板依赖 connection 服务；无完整业务 UI | 运行引擎、决策 token、子流程、断点恢复 |
| `dsh-task-dag` | MIT | fit/pan/drag DAG；投影驱动、不轮询；状态、导航、reduced-motion | 是可视化，不是编辑器 | 小地图/fit、运行图、键盘与无障碍 |
| `biz-ai#approvals` | Apache-2.0 | 把业务审批发到聊天；Bridge 协议写回业务系统 | 依赖外部 Bridge/聊天 | 客户内部系统审批回写 |
| ComfyUI | 参考 | 有类型端口、节点内控件、节点注册表、子图、模板、队列/局部重跑 | 弱类型、自定义节点版本地狱、缺治理 | 节点/字段 schema、控件、模板、子图；不照搬弱类型 |
| **我们已有** | — | 版本化发布、预设、发现/绑定、地图、追踪契约、专注视图、内联编辑、响应式 | — | 保留并作为差异化 |

### 1.2 关键结论

1. **`workflow-orchestrator` 的价值在“编排台形态”和“执行语义”，不在动作数量。** 它的动作是固定目录，加动作要改宿主、客户端和 UI；这类 fork 不适合做我们的底座。
2. **人工任务不是动作。** 动作是叶子副作用；人工任务需要任务状态、负责人、截止、审批载荷、审计、恢复，必须做成节点类型 + 收件箱。
3. **条件分支必须是引擎能力，不是动作。** 我们的外贸流程经常需要“报价通过 → 订舱，报价未通过 → 退回/终止”，这要求排他网关或条件路由，而不是只写日志。
4. **业务数据必须是一等公民。** 报价记录、联系人、时间线、单证不是“动作日志”，需要字段 schema、记录、附件、下游可读的结构化输出。
5. **专业感来自约束，而不是节点数量。** 领域节点、清晰字段、运行状态、人工任务和审计，比一张无限自由的节点图更像业务工作台。

---

## 2. 当前工作台盘点

### 2.1 已有资产（保留）

| 层 | 已实现 |
| --- | --- |
| 作者端 | 流程库、画布、拖拽/连线、发布快照、继续编辑、导入导出 JSON、置顶 |
| 节点 | 人工 / Agent / 外部等待 / 自动工具；右键/双击新建；卡片内联编辑；类型下拉 |
| 数据 | 信息收集四预设；运行记录；附件；能力绑定 |
| 能力 | LLM 需求解析、能力发现、候选排序、绑定、发布警告 |
| 地图 | 离线 PMTiles、真实港口坐标与航线、分屏/全屏、深色、WebGL 降级 |
| 物流 | Provider 契约；未接入时明确空白，不猜船位/航线 |
| 运行 | 发布快照运行、人工输入、外部等待、模拟 Agent/自动工具、暂停/恢复/取消、日志 |
| UI | 三栏外壳、专注/专业、Ledger 主题、状态动效、导览、字号、响应式、最小地图/适应 |

### 2.2 主要缺口

| 能力 | 当前 | 目标 |
| --- | --- | --- |
| 节点模型 | 四种 `StepKind` 写死 | `NodeTypeDefinition` + `FieldSchema` + `executor` 注册表 |
| 领域语义 | `kind` 同时表示执行方式和业务语义 | 执行器（human/agent/action/wait）与领域节点类型分离 |
| 执行引擎 | 模拟运行；无并行/条件/定时/重试/子流程 | DAG 引擎 + 网关 + 条件 + 定时 + 重试 + 子流程 |
| 人工任务 | 专注视图里的节点输入表单 | 全局收件箱、审批/填写、TTL、升级、审计、签名回调 |
| 外部事件 | 人工推进“外部等待” | Webhook/轮询/内部系统事件自动推进 |
| 动作 | 模拟工具 | 动作注册表：HTTP、脚本、内部系统、文档、通知、地图刷新；dry-run/白名单 |
| 作者体验 | 工具栏 + 右键新建 | 可收起节点库、拖入画布、点击添加、搜索、分类、最近使用 |
| 版本化 | 草稿/发布快照 | 运行只读快照、版本对比、审计 |
| 通用化 | 港口/地图/预设与核心混合 | 核心 + `trade` 领域包 + 领域节点/动作/模板 |
| 可观测 | 运行日志 | 运行时间线、审计日志、重试/恢复、产物 |
| 模板 | 无 | 模板库、导入导出、子流程、复制粘贴、撤销重做 |

---

## 3. 需求场景

目标不是做一个“万能 BPMN”，而是先把外贸/物流业务做得专业，再证明可扩展。

1. **询盘到出运**：客户询价 → 货代报价 → 确认舱位 → 单证收集 → 出运 → 船位追踪。
2. **人工审批**：报价超阈值、付款条件、单证缺失、异常费用，进入人工任务收件箱。
3. **外部等待**：等货代回传报价/舱位、等客户确认、等内部系统状态。
4. **Agent 执行**：解析需求、比较报价、生成单证草稿、发现能力并绑定。
5. **工具动作**：查询内部海运系统、生成 PDF、发通知、刷新地图数据、写入 ERP。
6. **异常与 SLA**：超时升级、重试、暂停、恢复、终止、审计。
7. **模板化**：不同业务线从模板开始，节点字段可配置。
8. **未来领域**：审批流、内容生产、运维流程只新增领域包，不改核心。

---

## 4. 产品原则

1. **流程优先**：画布是工作台，不是低代码玩具；默认给出业务节点，而不是空白图。
2. **数据诚实**：船位/航线没有可信来源就不显示；动作执行有 dry-run、白名单和审计。
3. **人工可控**：人工任务、审批、外部事件是持久状态，不是弹窗。
4. **领域可插拔**：核心只认识节点/字段/执行器/运行，外贸细节进入 `trade` pack。
5. **专业克制**：Ledger 纸感、专注/专业两种密度、克制动效；不把节点图画成霓虹蜘蛛网。
6. **新格式优先**：这是重大改版，不做旧流程兼容/迁移；新流程从节点注册表和新数据格式开始，旧数据如要保留需离线导出或人工重建。

---

## 5. 目标架构

```text
┌─────────────────────────────────────────────────────────────┐
│ Authoring UI                                                │
│ Process rail · Node palette (drag) · Canvas · Inspector      │
│ Bottom run log · Human task inbox · Template gallery        │
├─────────────────────────────────────────────────────────────┤
│ Registry                                                    │
│ NodeTypeDefinition · FieldSchema/Widget · ActionDefinition   │
│ Domain packs: trade / approvals / content / ...              │
├─────────────────────────────────────────────────────────────┤
│ Runtime                                                     │
│ DAG scheduler · gateways · conditions · timers · retries     │
│ human tasks · external events · subflows · snapshots · audit │
├─────────────────────────────────────────────────────────────┤
│ Adapters                                                    │
│ DSH session · tool/skill · HTTP · script · internal system   │
│ document · notification · map/tracking                       │
├─────────────────────────────────────────────────────────────┤
│ Persistence                                                 │
│ Workflow store v3 · run store · task store · audit · artifacts│
└─────────────────────────────────────────────────────────────┘
```

### 5.1 节点类型

执行器与领域语义分离。下表的 `builtin.*` 是**用户可见的 palette 预设**；引擎底层只有 7 个原语，见 5.1.5，预设不重复控制逻辑。

| 类型 | 执行器 | 作用 |
| --- | --- | --- |
| `builtin.trigger` | trigger | 启动运行：手动、定时、Webhook、内部事件 |
| `builtin.human` | human | 人工填写/确认/审批；可配表单与负责人 |
| `builtin.agent` | agent | 调用 DSH Agent/会话，产出结构化结果 |
| `builtin.wait` | wait | 等待外部事件、Webhook、内部系统状态 |
| `builtin.action` | action | 调用动作注册表中的工具/HTTP/脚本 |
| `builtin.gateway.parallel` | gateway | 扇出/汇合，所有分支都执行 |
| `builtin.gateway.exclusive` | gateway | 条件路由，多个分支中恰好选一个 |
| `builtin.timer` | timer | 流程内延迟/等待到指定时间；不启动运行 |
| `builtin.loop.foreach` | loop | 有界批量循环，对集合执行子流程 |
| `builtin.subflow` | subflow | 调用另一个流程/模板 |
| `builtin.terminate` | control | 终止运行 |

> “条件（是/否）”不再作为独立节点类型，而是排他网关的两分支快捷预设；底层只有一个排他网关执行器。

领域包示例：

- `trade.inquiry`（human）
- `trade.quote`（agent）
- `trade.booking`（wait）
- `trade.documents`（human/action）
- `trade.shipment-tracking`（wait/action）

#### 5.1.1 侧边栏：三个可展开分区

侧边栏只有三个一级分区，顺序固定：

```text
┌ 节点库 ─────────────────────┐
│ 搜索节点…                    │
│ 全部 / 通用 / 外贸            │
│                             │
│ 触发 ▾                    4 │
│   手动触发                   │
│   定时触发                   │
│   Webhook                    │
│   内部事件                   │
│                             │
│ 控制 ▾                    9 │
│   等待/延迟                  │
│   排他网关                   │
│   并行网关                   │
│   条件（是/否）              │
│   子流程                     │
│   ForEach / 循环             │
│   终止                       │
│   外贸 · 订舱确认            │
│   外贸 · 船位追踪            │
│                             │
│ 执行 ▾                   10 │
│   人工任务                   │
│   人工审批                   │
│   Agent                      │
│   自动动作                   │
│   外贸 · 询盘登记            │
│   外贸 · 货代报价比较        │
│   外贸 · 报价审批            │
│   外贸 · 单证收集            │
│   外贸 · 出运/装船           │
│   外贸 · 异常处理            │
└─────────────────────────────┘
```

- **触发**：只放起点事件，无输入边，负责创建运行。
- **控制**：等待/延迟、路由、调用、循环、终止；外贸的等待型节点（订舱确认、船位追踪）也在这里。
- **执行**：人工、审批、Agent、动作；外贸的填写/判断/执行节点也在这里。
- **外贸节点不单独成组**：用 `外贸` 标签和顶部筛选区分；切换筛选只影响三个分区里的显示，不新增第四组。
- 每个分区可独立展开/收起，状态持久化；搜索时自动展开命中分区；支持的交互：拖入画布、点击添加、右键菜单、双击空白新建。

**触发分区**

| 预设 | 底层 | 说明 |
| --- | --- | --- |
| 手动触发 | `event(start, manual)` | 工具栏“运行”或手动触发一次 |
| 定时触发 | `event(start, schedule)` | 一次、cron、每 N 分钟；时区/并发/错过策略 |
| Webhook | `event(start, webhook)` | 签名 URL、事件 key、幂等 |
| 内部事件 | `event(start, internal)` | 轮询内部系统状态变化，按 Provider 契约 |
| 外贸 · 船期变化触发（后续） | `event(start, internal)` | 放到触发分区，不新增分组 |

**控制分区**

| 预设 | 底层 | 说明 |
| --- | --- | --- |
| 等待/延迟 | `event(pause)` | 流程内等待；到期/事件恢复 |
| 并行网关 | `router(all)` | 扇出/汇合，等所有入边 |
| 排他网关 | `router(one)` | 多分支恰好一条，默认分支 |
| 条件（是/否） | `router(one)` | 两分支快捷预设 |
| 子流程 | `call(once)` | 调用另一个流程/模板，映射输入输出 |
| ForEach / 循环 | `call(foreach)` | 有界批量，最大次数/并发/汇总 |
| 终止 | `end` | 结束分支/运行 |
| 外贸 · 订舱确认 | `event(pause)` | 订舱号、船名航次、截关时间、事件来源 |
| 外贸 · 船位追踪 | `event(pause)` | 提单号、箱号、Provider、最新位置/时间 |

**执行分区**

| 预设 | 底层 | 说明 |
| --- | --- | --- |
| 人工任务 | `human(input)` | 填写/确认/复核；表单 schema、负责人、截止 |
| 人工审批 | `human(approval)` | 批准/拒绝/修改 payload |
| Agent | `agent` | 提示词、模型/能力绑定、输出 schema |
| 自动动作 | `action` | HTTP、内部系统、脚本、文档、通知 |
| 外贸 · 询盘登记 | `human(input)` | 客户、品名、数量、目的港、交期、附件 |
| 外贸 · 货代报价比较 | `agent` | 候选货代、比较维度、输出 schema |
| 外贸 · 报价审批 | `human(approval)` | 金额、毛利率、审批人/组、截止 |
| 外贸 · 单证收集 | `human(input)` | 发票、装箱单、报关资料、附件、完整性 |
| 外贸 · 出运/装船 | `action` | 调用内部系统更新出运状态 |
| 外贸 · 异常处理 | `human(input)` | 异常类型、责任方、方案、截止 |

#### 5.1.2 节点卡片形态

节点不再是“四种颜色 + 标题 + 说明”，而是由 **类型头 + 标题 + 关键字段摘要 + 运行/绑定状态 + 端口** 组成。

```text
┌──────────────────────────────────────┐
│ 人工 · 询盘登记              ● 待执行 │
│ 客户：ABC Trading                     │
│ 120 件家具 · 目的港 釜山 · 交期 12/20 │
│ 负责人：张三 · 截止 12/10  [附件 2]   │
└──────────────────────────────────────┘
```

```text
┌──────────────────────────────────────┐
│ Agent · 货代报价比较       ◐ 运行中 55%│
│ 5 家货代 · 价格 / 船期 / 目的港费用    │
│ 绑定：报价比较技能 → 候选 3 个        │
│ 输出：quote_comparison                │
└──────────────────────────────────────┘
```

```text
┌────────────────────────────┐
│ 外部等待 · 订舱确认   ◷ 等事件 │
│ 订舱号 SZ123 · 截关 12/18     │
│ 来源：内部海运系统 / 超时 2h  │
└────────────────────────────┘
```

```text
┌──────────────────────────────┐
│ ⚡ 触发器 · 每天 09:00  ● 已启用 │
│ 时区 Asia/Shanghai · 并发：跳过 │
│ 下次 12/08 09:00 · 手动也可触发 │
└──────────────────────────────┘
```

```text
      ┌──────────────────────────────┐
      │ ◇ 排他网关 · 报价审批结果      │
      │ ✓ 通过（≤50 万） → 订舱       │
      │ ✕ 拒绝（其他） → 修改报价      │
      │ ◌ 默认：升级审批（虚线）       │
      └──────────────────────────────┘
```

```text
┌──────────────────────────────┐
│ ↻ 循环 · 逐家货代报价  ×5 3/5  │
│ 集合：5 家货代 · 并发 2         │
│ 子流程：报价比较 v1             │
│ 汇总：quote_results[]           │
└──────────────────────────────┘
```

- **类型头**：领域标签（询盘登记）+ 执行器徽标（人工/Agent/动作/等待/触发器/网关）+ 状态。
- **字段摘要**：只显示 2–3 个最关键字段；完整字段在右侧检查器。
- **状态行**：负责人、截止、绑定、附件数、重试次数、dry-run、等待事件、触发器下次运行。
- **端口**：普通节点单入单出；触发器无输入、一个输出；排他网关 2 个以上带标签的输出，默认分支虚线；并行网关多入多出；循环节点一个输入/一个汇总输出，内部子流程另有画布。
- **控制节点**：更紧凑的几何卡片（触发器/网关/循环/定时/终止），不占与业务节点相同的视觉重量。
- **内联编辑**：双击后按字段 schema 展示输入、下拉、日期、文件、记录；不是把所有字段塞进卡片，卡片只放最常用的 2–3 个。
- **低缩放 LOD**：缩小到一定程度只显示类型、标题、状态；放大后恢复字段摘要。

#### 5.1.3 新格式与旧流程

- 这是一次重大改版：**不做旧流程兼容/迁移**。旧流程不会自动打开，避免把旧 `StepKind` 模型硬塞进新注册表。
- 现有 `human/agent/wait/auto` 的执行方式保留为通用执行器 `human/agent/wait/action`；新流程里它们是节点类型，不是写死的四种步骤。
- 新建外贸流程时，节点库优先展示 `trade.*` 领域节点；它们的执行器仍然是 human/agent/wait/action。
- 能力绑定是 Agent/动作节点的属性，不是节点；信息收集四预设是节点/流程上的记录面板，不是节点；地图/追踪是领域视图，不是节点。
- 现有 UI 资产保留：Ledger 三栏、专注/专业、地图、追踪契约、导览、字号、响应式；数据从新格式开始。

#### 5.1.4 控制节点语义

**触发器（Trigger）**

触发器是流程的起点：没有输入边，只有一个启动输出；任何一个触发器命中都会创建一次运行。运行记录里保存 `triggerId`、触发 payload 和触发方式。一个流程可以同时有手动、定时、Webhook 等多个触发器；手动触发器始终可用。

- **手动**：工具栏“运行”，可带参数。
- **定时**：一次、指定时间、cron、每 N 分钟；持久化时区、启用状态、下次运行时间、并发策略（跳过/排队/替换）、错过触发策略。
- **Webhook / 外部事件**：签名 URL、秘钥、事件 key、payload schema、幂等键。
- **内部事件**：轮询内部系统（如船期/状态变化），按 Provider 契约触发，不猜数据。

流程中间的“定时/延迟”是另一个节点：它只让当前运行等待到某个时间/时长，不启动新运行。不要把两者合并，否则调度语义会混乱。

**排他网关（Exclusive Gateway）**

排他网关是“多条路里恰好走一条”的条件路由：

- 上游完成后，网关按分支优先级依次评估条件；第一个为真的分支被选中，其他分支标记为 `skipped`。
- 所有条件都不满足时走 `默认分支`；没有默认分支则该网关失败，并记录原因，不静默继续。
- 网关本身**只做路由，不调用模型、不产生副作用**：条件读取字段/上游结果；需要模糊判断时，前置一个 Agent 或人工节点产出 `{ branch, confidence, reason }`，网关只按 `branch` 路由。这样网关的决策可审计、可重放，不会藏一次模型调用。
- 合流语义：排他分支在下游汇合时是“任一到达即可”，不是“等所有分支”；并行网关才是“等所有入边”。
- 视觉：紧凑菱形/卡片，分支行显示标签、条件、优先级；默认分支虚线；运行后高亮实际选中的分支。
- 典型用法：报价审批通过/拒绝/退回、单证完整/缺失/需复核、金额在预算内/超预算/需升级。

“条件（是/否）”只是排他网关的两分支快捷预设，底层不新增执行器。

**循环（Loop / ForEach）**

v1 建议只做**有界批量循环**，不做任意回边：

- `ForEach` 节点接收一个集合（如 5 家货代、若干箱、若干单证），对每一项调用一个子流程；支持最大条数、并发数、失败策略（fail-fast/continue）、结果汇总。
- 循环体放在子流程/子画布里，主图仍然是 DAG；每次迭代有独立状态和审计，取消会传播到所有迭代。
- 节点的**重试**是节点级策略（最大次数、退避、幂等键），不是图画回边；临时失败不需要用户画循环。
- “报价被拒 → 修改 → 再审批”这类反馈回路，先用有界 ForEach/子流程表达；等引擎稳定后再考虑带最大次数的 While/Until 节点。
- 不建议第一版支持任意 back-edge：调度、终止、审计和画布可读性都会迅速复杂化。

排他网关负责“走哪条路”，ForEach 负责“对每一项做一遍”，重试负责“失败了再试一次”——三者不要混成一个循环节点。

#### 5.1.5 最小正交控制结构

结论：**控制层 4 个原语，执行层 3 个原语，共 7 个**。palette 里的触发器、网关、循环、审批等是预设，不是 7 套独立引擎。

产品侧只暴露三组：

| 侧边栏分组 | 包含的预设 | 底层原语 |
| --- | --- | --- |
| 触发 | 手动、定时、Webhook、内部事件 | `event(start)` |
| 控制 | 等待/延迟、并行网关、排他网关、条件（是/否）、子流程、ForEach、终止 | `event(pause)`、`router`、`call`、`end` |
| 执行 | 人工任务、人工审批、Agent、自动动作 | `human`、`agent`、`action` |

“等待”放在控制组，但它和触发器共享同一个 `event` 原语：触发器是起点等待，等待是流程中暂停。外贸领域节点（询盘登记、订舱确认等）是执行/控制预设，不是第四组控制逻辑。

| 原语 | 唯一职责 | 覆盖的 palette 预设 | 不要拆成 |
| --- | --- | --- | --- |
| `event` | 等待/监听一个信号，决定开始或恢复 | 手动/定时/Webhook/内部事件触发；外部等待；定时/延迟 | trigger / wait / timer 三套调度 |
| `router` | 决定 token 走哪条、以及汇合策略 | 并行网关、排他网关、条件（2 分支） | parallel / exclusive / condition 三套路由 |
| `call` | 调用子流程，可选迭代 | 子流程、ForEach/循环 | subflow / loop 两套调用 |
| `end` | 终止分支或运行 | 终止 | terminate 与“结束”两套 |
| `human` | 人做工作：填写/审批/复核 | 人工任务、人工审批、领域人工节点 | approval 单独执行器 |
| `agent` | Agent 做工作 | Agent 执行、领域 Agent 节点 | — |
| `action` | 工具/HTTP/脚本做工作 | 自动动作、领域动作节点 | — |

**正交定义**：每个原语一个语义轴——When（event）、Where（router）、Reuse（call）、Stop（end）、Who（human/agent/action）。领域节点只加字段和标签，不加控制逻辑。

**为什么不是更少**：
- 理论最少可以去掉 router，把分支条件放到边上、汇合策略放到节点上（3 个控制原语），但业务用户很难看清“为什么走这条”，默认分支、审计、校验也没有自然落点；保留 router 更专业。
- 不建议把 human/agent/action 合成一个 `work` 原语：三者的表单、权限、执行器、结果 schema 差异太大，合成会得到一个巨型 mode 下拉。

**为什么不是更多**：
- 触发器/等待/定时共享 `event`；
- 并行/排他/条件共享 `router`；
- 子流程/循环共享 `call`；
- 审批/填写共享 `human`；
- 终止/结束共享 `end`。

**palette 策略**：面向用户展示任务化预设（手动触发、每天 09:00、等待货代回传、条件路由、并行审批、逐票循环、子流程、终止、人工审批、Agent、动作），引擎只实现 7 个原语。领域包再加“询盘登记/报价比较/订舱确认”等业务节点，它们仍然是这 7 个原语的 preset。

### 5.2 字段与控件

```ts
type FieldType =
  | 'text' | 'textarea' | 'number' | 'boolean'
  | 'select' | 'multiselect' | 'date' | 'file'
  | 'record' | 'json' | 'expression'

interface FieldDefinition {
  key: string
  label: string
  type: FieldType
  widget?: string
  required?: boolean
  options?: { value: string; label: string }[]
  placeholder?: string
  help?: string
  maxLength?: number
  default?: unknown
  visibleWhen?: Record<string, unknown>
}

interface NodeTypeDefinition {
  id: string
  label: string
  category: string
  executor: 'human' | 'agent' | 'wait' | 'action' | 'gateway' | 'condition' | 'timer' | 'control' | 'subflow'
  fields: FieldDefinition[]
  inputs: PortDefinition[]
  outputs: PortDefinition[]
  defaults?: Record<string, unknown>
  validate?: (fields) => string[]
  ui?: { icon?: string; accent?: string; summary?: (fields) => string }
}
```

### 5.3 动作注册表

```ts
interface ActionDefinition {
  id: string
  label: string
  category: string
  fields: FieldDefinition[]
  dryRun: boolean
  permissions?: readonly string[]
  execute(ctx: ActionContext, input: Record<string, unknown>): Promise<ActionResult>
  resultSchema?: FieldDefinition[]
}
```

首批动作：

- HTTP 请求（结构化响应，不只写日志）
- 内部海运系统查询（爬虫/API，凭据走 DSH secret）
- 生成单证（PDF/Word/Excel）
- 通知（邮件/IM/Webhook）
- 地图/追踪刷新
- 调用 DSH 工具/技能
- 脚本（默认 dry-run + 白名单）

### 5.4 人工任务模型

```ts
interface HumanTask {
  id: string
  runId: string
  nodeId: string
  kind: 'input' | 'approval' | 'review'
  title: string
  description: string
  inputSchema: FieldDefinition[]
  payload: Record<string, unknown>
  assignee?: { kind: 'user' | 'group'; id: string }
  dueAt?: string
  status: 'pending' | 'approved' | 'rejected' | 'expired' | 'cancelled'
  decision?: { by: string; at: string; note?: string; effectivePayload?: Record<string, unknown> }
  audit: AuditEvent[]
}
```

人工任务不是动作：它会让节点进入 `awaiting-human`，任务收件箱处理后才恢复运行。

### 5.5 运行模型

- 运行从**已发布快照**启动；草稿运行明确标注“未发布草稿”。
- 每个节点有 `queued/running/awaiting-human/awaiting-event/succeeded/failed/skipped/cancelled`。
- 支持暂停/恢复/取消、节点重试、超时、幂等键、补偿/终止。
- 运行事件写入 append-only 审计；敏感字段脱敏。
- 外部事件用签名 Webhook 或轮询适配器推进。

### 5.6 数据格式（新格式，不做旧流程兼容）

- 新工作台直接使用新格式；旧 `formatVersion: 2` 的流程、快照、运行记录**不导入、不迁移**。
- 新模型：`WorkflowNode { id, typeId, executor, title, fields, ports, position }`、`NodeTypeDefinition`、`RunRecord`、`HumanTask`、`AuditEvent`。
- 发布快照/版本化仍然保留，但只针对新流程；导入/导出也只支持新格式。
- 旧数据如需保留，离线导出或人工重建；不要在新格式里塞旧字段。
- 新格式从第一天就带 `schemaVersion`，后续升级走显式版本，而不是隐式兼容。

### 5.7 API 扩展

在现有 owner-only API 上增加：

| 方法 | 路径 | 作用 |
| --- | --- | --- |
| GET | `/workflow/types` | 节点类型/字段/动作注册表 |
| GET | `/workflow/templates` | 模板库 |
| POST | `/workflow/templates/:id/instantiate` | 从模板创建流程 |
| GET | `/triggers` | 当前流程的触发器与下次运行 |
| POST | `/triggers/:id/run` | 手动触发一次 |
| GET | `/human-tasks` | 收件箱 |
| POST | `/human-tasks/:id/decision` | 批准/拒绝/填写 |
| POST | `/runs/:id/retry-node` | 节点重试 |
| POST | `/runs/:id/resume` | 恢复 |
| POST | `/events/:key` | 签名外部事件 |
| GET | `/audit` | 审计查询 |

---

### 5.8 节点通信协议

#### 5.8.1 三条原则

1. **节点不互相调用**：节点只产出结果，由运行时负责路由；节点不持有下游地址。
2. **一条边 = 一条带类型的消息**：控制 token + payload 一起走；大对象只传引用。
3. **运行上下文是共享数据面**：节点输出按节点/端口/尝试追加，历史不覆盖；暂停、恢复、重放、审计都依赖它。

#### 5.8.2 端口与消息

```ts
type PortType =
  | 'flow' | 'text' | 'number' | 'boolean' | 'json'
  | 'record' | 'document' | 'decision' | 'event' | 'artifact' | 'any'

interface PortDefinition {
  id: string
  label: string
  type: PortType
  required?: boolean
}

interface FlowMessage {
  id: string
  runId: string
  traceId: string
  from: { nodeId: string; port: string }
  to?: { nodeId: string; port: string }
  attempt: number
  createdAt: string
  payload: {
    type: PortType
    value?: unknown        // 小对象内联
    ref?: string           // 大对象/文件：artifact://...
    summary?: string       // 日志/画布预览
  }
  meta?: {
    branch?: string        // 排他网关选中的分支
    triggerId?: string     // 触发器
    humanTaskId?: string   // 人工任务
    eventKey?: string      // 外部等待
  }
}
```

- 每个节点声明 `inputs/outputs` 端口；边必须 `output.type → input.type` 兼容，`any` 是通配。
- 普通执行节点：输入 `flow`，输出 `result`，可选 `error`。
- 人工节点：输入 `flow`，输出 `decision`（批准/拒绝/提交的 payload）。
- 等待节点：输入 `flow`，输出 `fired` / `timeout`。
- 排他网关：输入 `flow`，输出多个带标签的分支；并行网关：输入 `flow`，输出多个分支并在汇合时等待全部。
- 子流程/ForEach：输入 `flow` + 参数端口，输出 `result` / `results`（数组）。
- 触发器：无输入，输出 `flow` + 初始 payload。

#### 5.8.3 运行时如何通信

```text
Trigger --flow(payload)--> Human --decision--> Router --approved--> Action
                                      \--rejected--> Human
        RunContext: data / node outputs / artifacts / audit（共享数据面）
```

- **顺序**：上游节点 `result` 端口 → 下游 `in` 端口，运行时生成一条消息。
- **并行**：`router(all)` 发 N 条消息，各分支独立执行；`router(all)` 汇合时等所有入边，聚合结果。
- **排他**：`router(one)` 只发一条消息，其他分支标记 `skipped`；汇合是任一到达即可。
- **等待**：节点进入 `awaiting-event`，注册 `eventKey`；外部事件命中后恢复，超时发 `timeout` 消息。
- **人工**：节点进入 `awaiting-human`，创建 HumanTask；收件箱决定后发 `decision` 消息恢复运行。
- **子流程/ForEach**：`call` 节点把父输入映射到子流程输入；子流程结束后把输出映射回父节点；ForEach 对每一项发一条消息，汇总为 `results`。
- **错误**：节点失败产生 `error` 消息；如果 `error` 端口有连线，走异常分支；否则按运行策略失败/重试。

#### 5.8.4 上下文、数据与表达式

```ts
interface RunContext {
  runId: string
  workflowVersion: number
  trigger?: { id: string; payload: unknown }
  data: Record<string, unknown>        // 客户、报价、单证等运行数据
  nodes: Record<string, {
    status: string
    outputs: Record<string, FlowMessage['payload']>
    attempts: number
  }>
  vars: Record<string, unknown>        // 节点可写的运行变量
  actor: { kind: 'user' | 'system'; id: string }
  // secrets 只注入 action 适配器，不进入日志/画布
}
```

- 节点通过 `inputs` 接收直接上游结果；通过 `{{ nodes.quote.outputs.result.total }}` 这类安全表达式读取运行上下文。
- 大文件/单证/图片存为 artifact，消息只带 `ref`；节点结果有 schema，下游可校验。
- 运行数据（客户、报价、单证）是共享数据面，不是隐藏全局变量：写入有审计，敏感字段脱敏，人工任务可读写。
- 表达式只支持受控语法，不执行任意 JS；缺失变量是显式错误，不静默变成空值。

#### 5.8.5 节点契约

```ts
interface NodeExecutionContext {
  run: RunContext
  node: { id: string; typeId: string; primitive: string; fields: Record<string, unknown> }
  inputs: Record<string, FlowMessage['payload']>
  services: {
    humanTasks: HumanTaskService
    artifacts: ArtifactService
    llm: LlmService
    http: HttpService
    events: EventService
    audit: AuditService
  }
  signal: AbortSignal
}

interface NodeResult {
  status: 'succeeded' | 'failed' | 'awaiting-human' | 'awaiting-event'
  outputs?: Record<string, FlowMessage['payload']>
  artifacts?: string[]
  logs?: { level: 'info' | 'warn' | 'error'; text: string }[]
  metrics?: Record<string, number>
}
```

运行时只认这层契约；领域节点、第三方动作适配器都实现同一契约。这样节点可以暂停、恢复、重放，也可以在宿主/远程 worker 上执行。

#### 5.8.6 画布上的通信可视化

- 端口显示类型与标签；非法连接在拖线时直接拒绝。
- 边可以查看“携带了什么”：类型、最近一次 payload 摘要、目标端口。
- 运行轨迹显示每条消息：从哪个节点/端口，到哪个节点/端口，分支、尝试次数、耗时。
- 大对象不画在边上，只显示 `artifact://...` 引用和摘要。

---

## 6. 分阶段路线图

> 估算按“1 人 + AI 协作、每迭代 1–2 周”的节奏，实际按验收结果调整。

### Phase 9：注册表与作者台（P0，建议先做）

**目标**：把节点变成可扩展的类型；把编排台做出专业形态。按新格式重做，不背旧流程兼容。

- 9.1 节点/字段 schema、内置类型、触发器/网关/循环定义、新格式校验
- 9.2 可收起节点库固定三个可展开分区（触发/控制/执行）+ 外贸标签筛选 + 拖入/点击添加 + 搜索
- 9.3 schema 驱动的检查器与卡片内联字段、校验
- 9.4 底部可折叠运行日志（借鉴 orchestrator）

**验收**：

- 新格式草稿可创建、保存、发布；不要求旧流程加载。
- 内置节点由注册表渲染；触发器/排他网关/循环在节点库中可见。
- 新增一个示例领域节点不改核心 UI。
- 拖拽、点击、右键、双击四种入口一致。
- 侧边栏只有三个可展开分区（触发/控制/执行）；外贸节点放在对应分区内，用「外贸」标签和筛选区分，不新增第四组。
- 1440/1024/598 三档、深浅色、字号 120% 不溢出。
- `npm run check:all` 通过。

### Phase 10：执行引擎 v2（P0）

**目标**：真正的 DAG 运行，而不是模拟流程。

- 触发器：手动、定时（一次/cron/周期）、签名 Webhook、内部事件
- 顺序、并行扇出/汇合、排他网关（多分支、默认分支）、终止
- 流程内定时/延迟、节点超时、重试、幂等
- 有界 ForEach + 基础子流程（引用/内嵌）；v1 不做任意回边
- 真实 DSH 会话适配器（Agent/任务节点）
- 动作适配器（HTTP/脚本/工具，dry-run）
- 运行快照、运行日志、SSE 事件、暂停/恢复/取消

**验收**：

- 示例：并行报价比较 → 汇合 → 排他网关 → 人工审批/退回 → 订舱。
- 定时触发器到点启动；手动运行不走定时。
- 失败节点可重试；暂停/恢复不丢状态。
- 运行只读发布快照；草稿运行有明确标识。
- 引擎单测覆盖触发器、排他网关、ForEach、重试、取消、恢复。

### Phase 11：人工任务与审批收件箱（P0）

**目标**：把人工步骤升级为真正的业务任务。

- `HumanTask` 节点类型、全局收件箱、角标
- 填写/审批/复核；批准/拒绝/编辑 payload
- 负责人/组、TTL、升级、通知
- 签名 Webhook/回调恢复
- 不可变审计

**验收**：

- 运行到人工节点暂停，收件箱处理后才继续。
- 超时升级；批准/拒绝的结果写回运行。
- 审计能回答“谁、何时、为什么、改了什么”。

### Phase 12：外贸领域包与集成（P1）

**目标**：把业务能力接上，同时不污染核心。

- `trade` pack：港口、地图、单证/报价/联系人/时间线预设
- 内部海运系统查询动作（爬虫/API，凭据、限流、审计）
- 物流追踪 Provider；没有数据时保持空白
- 单证生成、通知、地图刷新
- 能力发现/绑定真正参与执行

**验收**：

- 端到端跑通“询价 → 报价 → 订舱 → 单证 → 追踪”。
- 内部系统不可用时明确失败/等待，不猜数据。
- 动作默认 dry-run；真实执行需显式授权。

### Phase 13：规模化作者体验（P1）

**目标**：让非程序员能维护多条流程。

- 模板库、导入/导出、流程复制
- 子流程库/复用、节点组、折叠
- 撤销/重做、复制/粘贴、多选、框选
- 条件分支的易用编辑；受控 While/Until 若进入范围，必须带硬上限
- 第二个领域包演示核心通用性

**验收**：

- 从模板创建 6 步流程 < 5 分钟。
- 新增领域包不需要改核心画布/引擎。
- 模板导入导出可跨机器使用。

### Phase 14：加固与发布（P1）

- 安全：动作白名单、权限、凭据、审计、重放保护
- 性能：大流程、长运行、SSE、内存
- 兼容：DSH 版本、桌面/Web；新格式导入/导出
- 文档、截图、升级说明、验收记录
- 响应式/无障碍/减少动效

---

## 7. 第一批落地（立即可以开始）

### Phase 9.1 注册表 + 新格式

文件：

- `src/shared/workflow-schema.ts`：`FieldType/FieldDefinition/NodeTypeDefinition/PortDefinition`
- `src/shared/node-types.ts`：内置节点 + 触发器/排他网关/循环定义 + 示例 `trade.inquiry`
- `src/shared/process.ts`：新格式校验（不做 v2 迁移）
- `src/host/store.ts`：新格式原子写/锁
- `tests/workflow-schema.test.ts`、`tests/workflow-format.test.ts`

验收：

- 新格式 fixture 可创建、保存、发布、导入/导出。
- 新节点类型（含触发器/排他网关/ForEach）可以被注册、校验和序列化。
- 旧 v2 数据明确拒绝或忽略，不做隐式迁移。

### Phase 9.2 节点库与拖拽

文件：

- `src/client/components/NodePalette.tsx`
- `ProcessCanvas.tsx`：drop、click-to-add、上下文菜单
- `StepCreateMenu.tsx`：从注册表生成
- `styles/palette.css`

验收：

- 从节点库拖入画布，落点准确；点击也可添加。
- 分类、搜索、最近使用；Esc/点击外部关闭。
- 右键/双击新建仍可用（不依赖旧流程）。

### Phase 9.3 schema 字段

- `SchemaField.tsx` + `FieldRenderer`（text/number/select/boolean/date/record）
- `NodeInspector` 与 `StepNodeCard` 内联编辑共用 schema
- 字段校验、必填、帮助、可见条件

### 9.4 运行日志抽屉

- 画布底部可折叠 `RunLogDrawer`；不替代专注视图
- 节点状态、时间、错误、重试、人工任务

---

## 8. 质量门与验收

- 每次提交：`npm run check:all`；新增 schema/新格式测试。
- 视觉验收：1440/1024/598；深浅色；字号 90/120%；减少动效。
- 数据验收：新格式往返；触发器/分支配置序列化；旧格式明确拒绝。
- 运行验收：成功、失败、暂停、恢复、取消、超时、重试、人工任务、外部事件。
- 安全验收：owner-only、动作 dry-run/白名单、凭据不落日志、审计可查。
- 文档：每个 Phase 一份 `docs/phase-*.md`，README 更新。

---

## 9. 风险与不做什么

### 风险

- DSH 版本/connection 服务兼容性；真实会话会消耗 token。
- 动作执行的安全边界；必须默认 dry-run + 白名单。
- 旧流程不兼容：接受旧数据不迁移；如需保留只能离线导出/人工重建，不能在新格式里偷偷塞旧字段。
- 循环范围：v1 只做有界 ForEach + 节点重试；任意回边/无界 While 会显著增加调度、取消、审计和画布复杂度。
- 范围膨胀；不要一开始做完整 BPMN。
- 第三方代码许可；MIT/Apache 可参考，AGPL/无许可只借思路。

### 不做

- 不 fork `dsh-workflow-orchestrator` 作为底座；借形态和语义。
- 不做旧流程兼容/迁移；新格式从注册表开始。
- 不把触发器与流程内定时混成一个节点。
- 不把动作节点当成人工任务；不把审批做成弹窗。
- 不让任意命令/HTTP 默认真实执行。
- v1 不做无界回环/任意 While 循环；只用有界 ForEach + 节点重试。
- 不猜船位、航线、外部系统状态。
- 不把外贸字段写进核心；trade pack 承载。
- 不为了“通用”牺牲当前外贸场景的专业性。

---

## 10. 建议决策

1. **先 Phase 9.1/9.2**：注册表 + 节点库/拖拽，这是所有后续工作的地基。
2. **Phase 10 与 Phase 11 紧接**：没有执行引擎，人工任务只是表单；没有人工任务，执行引擎不完整。
3. **Phase 12 才接内部系统**：先把流程/任务/审计做对，再接真实数据，避免猜。
4. **保留现有 UI 资产**：Ledger 视觉、专注/专业、地图、追踪契约、导览、字号、响应式。
5. **节点库按 orchestrator 的形态，但不复制它的硬编码**：分类、拖拽、属性、运行日志；底层由我们的 schema/registry 驱动。
6. **触发器独立**：手动/定时/Webhook/内部事件都是触发器；流程内定时是延迟节点。
7. **排他网关是唯一条件路由**：条件是它的两分支预设；并行网关只负责扇出/汇合。
8. **循环先做有界 ForEach + 重试**：不做任意回边；While/Until 留到引擎稳定后。
9. **不做旧流程兼容**：新格式、新数据，避免在旧模型上打补丁。

---

## 11. 下一步

如果这份计划方向确认，第一刀切在 **Phase 9.1 + 9.2**：

- 定义 `NodeTypeDefinition` / `FieldSchema` / 新格式（不做旧流程迁移）
- 内置节点、触发器、排他网关、ForEach 进入注册表
- 可收起节点库 + 拖入画布
- schema 驱动的检查器/内联编辑
- 运行日志抽屉

这一步完成后，工作台会从“四种步骤的编辑器”变成“可以长出任意领域节点、带触发器与条件路由的编排台”。

---

## 12. 参考实现

- 已在 `D:\00Workstation\K_next\refer` 下载 13 个参考项目；清单、commit、许可与阅读重点见 `refer/README.md`。
- 只读参考：**未安装、未构建**，没有加入 DSH profile 或工作台依赖。
- MIT/Apache-2.0 可按许可证参考；`dsh-knj-workflow`（仓库无 LICENSE 文件）和 `omnimux-client`（AGPL-3.0）只借思路，不复制代码。
- 优先阅读：
  - `dsh-superagent`：Policy / Mandate / Ticket / review / recovery
  - `dsh-approval-inbox`：非阻塞审批队列与一次性重试
  - `dsh-approval-preflight`：节点级批准、挂起、审计
  - `dsh-workflow-orchestrator`：左侧节点库 + 画布 + 属性 + 运行日志
  - `dsh-auto-workflow`：持久并发节点图与 human/gate/subworkflow
  - `dsh-workflow-canvas` / `dsh-task-dag`：画布、Lead 拍板、fit/pan/DAG
