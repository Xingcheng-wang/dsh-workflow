# dsh-trade-flow · 中韩贸易流程工作台

[![DSH Plugin](https://img.shields.io/badge/DSH-plugin-0F766E?style=flat-square)](https://github.com/Xingcheng-wang/dsh-workflow)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.2.3--alpha.4-1F2937?style=flat-square)](https://github.com/deepseek-ai/deepseek-harness)
[![Version](https://img.shields.io/badge/version-0.2.0-8B5E3C?style=flat-square)](https://github.com/Xingcheng-wang/dsh-workflow)

一个运行在 **DeepSeek Harness（DSH）** 里的可视化业务流程工作室，面向中韩外贸场景，
也可以用来编排任意「信源 → 控制 → 动作」型流程。

它把三件事放在同一个画布里：**数据从哪里来**、**流程怎么走**、**每一步由谁来做**。
Agent 节点会创建真实的 DSH Agent 并调用模型与工具；人工节点会把任务送进收件箱；
数据、文件和导出产物真正落盘。贸易报价示例、物流事件模拟等演示路径会明确标注为
**模拟**，不会伪装成真实承运人数据。

- 仓库：<https://github.com/Xingcheng-wang/dsh-workflow>
- 插件包名：`dsh-trade-flow`
- 当前版本：`0.2.0`
- DSH 兼容范围：`>=0.2.3-alpha.4 <0.3.0`

---

## 目录

- [它解决什么问题](#它解决什么问题)
- [功能总览](#功能总览)
- [31 个节点预设](#31-个节点预设)
- [画布与交互](#画布与交互)
- [运行、监控与可调节面板](#运行监控与可调节面板)
- [Agent 真实执行](#agent-真实执行)
- [数据、配置与产物](#数据配置与产物)
- [账户与数据隔离](#账户与数据隔离)
- [子流程与有界循环](#子流程与有界循环)
- [中韩物流与离线地图](#中韩物流与离线地图)
- [真实性与模拟边界](#真实性与模拟边界)
- [快速开始](#快速开始)
- [使用路径](#使用路径)
- [API 与存储](#api-与存储)
- [架构与目录](#架构与目录)
- [开发与测试](#开发与测试)
- [参考项目与致谢](#参考项目与致谢)
- [已知边界](#已知边界)
- [许可](#许可)

---

## 它解决什么问题

外贸业务的信息和动作往往分散在邮件、表格、货代系统、内部审批和聊天记录里。
这个插件把一条业务流程拆成三类可组合的节点：

1. **信源**：文件、HTTP 接口、示例数据、已有数据集，或手动/定时/事件触发。
2. **控制**：排他网关、并行网关、等待事件、子流程、ForEach 循环、结束。
3. **动作**：人工任务、人工审批、Agent 执行、记录、HTTP、设置变量、导出，
   以及外贸询盘、报价、单证、订舱、出运、异常、复盘等业务预设。

典型落地场景：

```text
大量外贸信息（信源处理）
→ 选择最优性价比的物流方案（控制逻辑）
→ 方案敲定前根据信息变动复核是否仍最优（反馈）
→ 监督物流全流程（执行工具）
→ 复盘并输出结构化产物（输出信息）
```

插件自带两条 K 账户示例流程：**中韩贸易 · 询盘到出运** 和
**外贸物流择优与复盘**。游客账户只保留一条通用教学流程，方便从零理解整个模型。

---

## 功能总览

| 能力 | 说明 |
| --- | --- |
| 三类节点库 | 信源 7 个、控制 8 个、动作 16 个，共 31 个预设，支持搜索与分类折叠 |
| 可视化编排 | 拖拽/点击添加、连线、双击卡片改名、右键或双击空白快速添加、结构优先自动排布 |
| 真实 Agent | 每个 Agent 节点创建真实 DSH Agent，支持工作模式、模型、推理强度、工作目录、超时与最大输出 |
| 产物契约 | 明确要求 Agent 产出什么；Markdown/JSON 两种交付格式；JSON 字段合并给下游 |
| 人工收件箱 | 人工任务、审批、Agent 提问统一进入收件箱，回答后原流程继续 |
| 运行监控 | 顶部进度带、画布 HUD、活动边流动光点、逐节点状态、日志、等待与子运行 |
| 可调节面板 | 底部运行面板可拖高，右侧检查器可拖宽；支持键盘、双击复位与持久化 |
| 数据处理 | CSV/JSON 上传与解析、HTTP 拉取、示例数据、已有数据集复用、预览与导出 |
| 账户隔离 | 游客与自建账户权限相同，但流程、运行、收件箱、工具和数据彼此隔离 |
| 子流程/循环 | 已发布的同账户子流程、最多 8 层嵌套、有界 ForEach（硬上限 200 项） |
| 离线航线图 | 中韩及邻近海域 PMTiles 离线底图，MapLibre 渲染，计划航线不冒充实时船位 |
| 发布与恢复 | 草稿自动保存、乐观 revision、发布校验、Host 重启后的运行恢复 |
| 主题与字号 | 浅色/深色 Ledger 主题，90/100/110/120% 全局字号缩放 |
| 响应式 | 以插件面板宽度为容器的响应式布局；窄屏时右侧检查器变为覆盖层 |

---

## 31 个节点预设

### 信源（7）

| 节点 | 作用 |
| --- | --- |
| 手动触发 | 由用户点击「运行」启动 |
| 定时触发 | 已发布流程按计划启动（Host 每 15 秒检查一次） |
| 内部事件 | 通过事件接口匹配 `eventKey` 后启动 |
| 文件数据源 | 上传 CSV/JSON/文本并解析为数据集 |
| 接口数据源 | 从 HTTP(S) 端点拉取 CSV/JSON（支持模板） |
| 已有数据集 | 复用当前账户下已解析的数据集 |
| 外贸报价示例（演示） | 生成确定性的示例报价数据，明确标注为模拟 |

### 控制（8）

| 节点 | 作用 |
| --- | --- |
| 等待事件 | 挂起运行，直到收到指定 `eventKey` 的数据 |
| 排他网关 | 按顺序判断分支条件，只走第一条命中的分支，可设默认分支 |
| 并行网关 | 扇出到所有分支；汇聚时等待所有入边确定（完成或判定为死路） |
| 子流程 | 调用同账户内已发布的另一条流程，最多 8 层 |
| ForEach 循环 | 对数组逐项执行已发布子流程，默认最多 200 项 |
| 结束 | 正常结束或失败结束 |
| 外贸·订舱确认 | 等待订舱事件的外贸等待节点 |
| 外贸·船位追踪 | 等待船位事件的外贸等待节点 |

### 动作（16）

| 节点 | 作用 |
| --- | --- |
| 人工任务 | 表单填写，提交后继续 |
| 人工审批 | 通过/退回，驱动后续分支 |
| Agent 执行 | 创建真实 DSH Agent 执行任务 |
| 记录动作 | 向运行日志追加一条消息 |
| HTTP 动作 | 默认试运行；关闭试运行后发送真实 HTTP(S) 请求 |
| 设置变量 | 写入 `vars.*`，供下游模板使用 |
| 导出数据集 | 将数据集导出为 CSV/JSON 产物 |
| 外贸·物流择优 | 按成本/时效/可靠性权重选择方案 |
| 外贸·最优性复核 | 根据信息变动判断是否仍最优 |
| 外贸·物流复盘 | 汇总实际费用、天数、异常与评分 |
| 外贸·询盘登记 / 报价审批 / 单证收集 / 出运日志 / 异常处理 | 外贸业务动作 |
| 外贸·报价比较（演示） | 生成示例报价比较结果，不是真实承运人报价 |

「动作」里还有一组**自定义工具**：工具由名称、说明、图标、参数和一种实现
（`log` / `http` / `agent`）组成，保存后立即出现在节点库中。内置外贸动作作为
只读的「内置工具」展示；用户自建工具可以编辑、复用并在账户间隔离。

---

## 画布与交互

- 左侧是**流程列表**和**节点库**。节点库严格按 **信源 / 控制 / 动作** 三段折叠，
  支持搜索以及「全部 / 工具」筛选。
- 拖拽节点到画布，或直接点击节点把它追加到最右侧。
- 从节点出口拖到另一个节点入口即可连线；选中连线或节点后按 Delete 删除。
- 双击卡片标题可直接改名；右键或双击空白画布打开快速添加菜单。
- **按结构排布**按最长路径分层：并行分支同列上下堆叠，顺序链路从左到右，
  不会为了塞进小窗口而自动换行。
- 画布支持平移、缩放、适应视图和小地图；边使用三次贝塞尔曲线。
- 运行中，已交付的边会流动，活动边显示移动光点；已完成/死路会改变样式。
- **节点检查器**由节点 schema 生成：文本、多行文本、数字、布尔、下拉、表单字段、
  分支条件、Agent 模型选择器等。
- **流程设置**编辑流程名称、说明、流程配置键值表，并展示结构检查结果。
- 顶部始终显示保存状态、节点/连线数量、当前运行状态；手动保存、发布、运行/取消运行
  和收件箱都在顶栏。
- 支持浅色/深色主题与全局字号缩放；所有布局以插件面板宽度为容器进行响应式调整。

---

## 运行、监控与可调节面板

### 运行状态

- **顶部进度带**：运行状态、当前节点、完成数/总数、百分比和逐节点状态胶囊；
  点击可打开运行面板，点击步骤可定位节点。
- **画布 HUD**：在画布内显示当前节点与进度，点击可把当前节点居中。
- **活动边动画**：数据正在交付的边会出现移动光点；已完成和死路边有不同样式。
- **运行面板**：节点时间线、事件与任务、Agent 结果、模拟/试运行结果、子流程运行、
  日志（最近 80 行）、数据集预览和产物下载。

### 两个可调节面板

底部**运行面板**和右侧**节点检查器/流程设置**都可以调整尺寸：

| 面板 | 拖拽位置 | 键盘 | 复位 | 持久化 |
| --- | --- | --- | --- | --- |
| 运行面板 | 顶部中央握柄，向上/向下拖动 | ↑ / ↓ 调整，Shift 加速，Home/End 到极限 | 双击握柄或 Enter | `trade-flow.studio.panel.v1.run-panel-height` |
| 右侧面板 | 左边缘握柄，向左/向右拖动 | ← / → 调整，Shift 加速，Home/End 到极限 | 双击握柄或 Enter | `trade-flow.studio.panel.v1.inspector-width` |

两个握柄都是可聚焦的 `separator`，带 `aria-valuemin/max/now/valuetext` 和
`aria-controls`。拖动时使用窗口级指针监听，指针离开手柄或窗口失去焦点也会正确结束；
按 Escape 可取消本次拖动并恢复原尺寸。面板尺寸按容器宽度/高度夹紧：

- 运行面板最小 160px，最大不超过舞台高度的 70%，并为画布保留至少 180px。
- 右侧面板最小 280px，最大 620px；窄屏覆盖模式下硬上限为容器宽度的 92%。
- 用户偏好与实际生效尺寸分离：窗口变窄时只夹紧显示值，窗口恢复后仍回到用户选择的尺寸。
- 尺寸在刷新、切换流程和重新打开面板后保留；单击握柄不会意外写入当前默认值。

---

## Agent 真实执行

`Agent 执行` 节点不是模拟器。每次运行都会通过 DSH 的 `agents` 服务创建一个真实
Agent 会话，挂载所选 agent preset，提交渲染后的提示词和上游 JSON，等待本轮结束，
记录最终文本和全部工具调用。

### 可配置项

| 设置 | 说明 |
| --- | --- |
| 工作模式 | 挂载 DSH agent preset：`standard`（默认，含工作区读写）、`ptc`、`minimal`、`cordis` |
| 模型 | 从 DSH 模型目录选择 provider/model；留空跟随 DSH 当前默认模型 |
| 推理强度 | 只显示所选模型支持的努力等级（如 Off/Low/High/Max）；留空使用模型默认 |
| 工作目录 | Agent 读写文件和执行命令的根目录 |
| 最大输出 tokens | 0 表示使用模型默认值 |
| 超时 | 超过时间取消本次 Agent 执行，默认 300 秒 |
| 允许 Agent 提问 | 开启后，`ask_user_question` 会进入收件箱并暂停流程 |

### 产物契约

Agent 节点可以明确声明「要产出什么、怎么交给下一步」：

- **产物要求**：文件、字段、验收标准等自然语言约束，会随任务一起交给 Agent。
- **交付格式**：
  - `Markdown`：保留完整文本，适合分析、建议、报告。
  - `JSON`：从最终文本中提取 JSON 对象，按 **JSON 交接字段** 校验必填字段。
- **JSON 交接字段**：声明下游需要使用的字段。校验通过后，这些字段会合并进运行输出，
  下一个节点可以直接用 `{{summary}}`、`{{artifacts}}` 等模板引用。

例如：让 Agent 在指定工作目录生成 `report.md`，交付格式选 JSON，字段填
`summary, artifacts`。运行后节点输出包含 `summary` 和真实文件路径数组 `artifacts`，
下游的日志、HTTP 或导出节点可以直接使用。

### 结果预览与提问

- Agent 输出用 DSH 的 Markdown 组件渲染，支持标题、表格、列表、代码块和全屏「放大」预览。
- JSON 交付会显示字段卡片和原始 JSON；每次工具调用都可展开查看参数、结果和错误。
- 开启提问后，Agent 调用 `ask_user_question` 会创建一个 **Agent 提问** 收件箱任务，
  运行进入 `awaiting-human`；用户在收件箱选择或填写答案后，Agent 继续执行。
- Agent 的审批策略固定为 `never`：需要交互审批的工具会被拒绝，而不是静默挂起。
  高风险写入建议在 Agent 前放一个人工审批节点；DSH 的沙箱策略不会被绕过。
- Host 重启后，等待中的实时 Agent 会话无法恢复；相关运行会以明确原因失败，
  不会留下一个永远没人能回答的任务。

---

## 数据、配置与产物

- **文件数据源**：上传 CSV/JSON/文本（单文件上限 20MB），解析为 JSONL 数据集。
- **接口数据源**：从 HTTP(S) 拉取并解析，URL 支持 `{{config.key}}` 与上游字段模板。
- **已有数据集**：在当前账户内复用已解析的数据集。
- 运行图里只传递数据集元数据、列定义和 20 行预览，不把整张表塞进运行快照。
- **导出数据集**：把数据集写成 CSV/JSON 产物，可在运行面板下载。
- **流程配置**：流程设置里的键值表会在每次运行时快照为 `run.config`，并注入起始消息；
  模板中可用 `{{config.key}}`。
- **设置变量**：写入 `vars.*`，供下游模板使用。
- **运行产物**：日志、节点输出、尝试次数、等待事件、人工任务、子运行和产物文件都随运行持久化。

数据目录默认位于：

```text
$DSH_HOME/data/trade-flow/studio/
├── workflows.json
├── accounts.json
├── runs/
└── data/
    ├── files/
    ├── datasets/
    └── artifacts/
```

所有写入使用原子写入；文件权限 `0600`，目录权限 `0700`。

---

## 账户与数据隔离

- 默认账户是**游客**，无需密码，只保留一条通用教学流程
  **新手教学 · 账户与完整流程**。
- 内置 **K** 账户，初始密码 **K**，拥有外贸流程和外贸工具库。
- 所有账户权限相同；差异只在数据归属。流程、运行、收件箱任务、自定义工具、
  数据集、文件和产物都按账户隔离，切换账户会重新加载对应数据。
- 游客与新建账户看不到、也不能添加/发布外贸专用节点；外贸节点与工具属于 K。
- 支持注册、登录、切换、退出到游客、修改密码、删除自建账户。
- 密码使用 scrypt 加盐哈希；会话使用签名的 HttpOnly、SameSite=Strict Cookie，
  作用域限定在插件 API 路径。
- 这些账户是**本地业务档案**，不是多租户安全边界；DSH 路由本身仍然只允许所有者访问。

游客教学流程包含 15 个节点，覆盖：账户确认、人工输入、排他路由、人工审批、
退回路径、并行执行、Agent 任务、运行变量、日志和两个结束分支。

---

## 子流程与有界循环

- **子流程**调用同账户内**已发布**的另一条流程；目标未发布会被拒绝。
  父流程输入作为子流程起始消息，子流程到达结束节点后，输出连同
  `childRunId`、`childWorkflowId`、`childStatus` 合并回父节点。
- 最多 8 层嵌套，并按父调用栈做循环检测。
- **ForEach 循环**对数组逐项顺序执行已发布子流程。输入路径可以是 `items`、
  `dataset.rows` 等；每项接收 `item`/命名项、`index`、`total`。
  最大 200 项（硬上限），父节点输出 `iterations` 和 `results` 数组。
- 子运行是正常运行：可以暂停在人工任务或等待事件上，随父运行取消，
  完成后继续父流程；父运行面板可以查看和操作子运行。
- 不支持任意图回边和无界 While/Until；批量场景请使用有界 ForEach 或子流程。

---

## 中韩物流与离线地图

- **完全离线**的中韩及邻近海域底图：PMTiles（z0–z8，约 27MB），由 MapLibre 渲染。
  不需要字体服务器、API Key 或在线瓦片。
- 航线是基于 NGA World Port Index 港口坐标、在 Eurostat 海上网络上预计算的路径
  （`searoute-ts`），不是手绘曲线。
- 地图只在展开时挂载：画布内分栏或全屏，Escape 返回；检查器/聚焦视图保留轻量 SVG 缩略图。
- 地图明确标注为**计划航线**，不用于追踪。
- **物流追踪**标签页定义了内部物流系统的契约与提供方接缝，但尚未连接爬虫：
  在拿到系统 URL、认证方式和响应样例之前，所有查询字段保持禁用，并明确说明原因。
  插件**不会猜测**船位、航线或航运状态。

---

## 真实性与模拟边界

这是本插件最重要的产品约束之一：**不把模拟包装成真实执行**。

| 类别 | 行为 |
| --- | --- |
| 真实执行 | Agent 节点创建真实 DSH Agent；文件/HTTP 数据源、导出、日志、变量、人工任务执行真实本地 I/O |
| 真实 HTTP | HTTP 动作/工具在关闭「试运行」后发送真实请求；仅允许 http/https，默认 15 秒超时 |
| 试运行 | HTTP 动作/工具默认 `dryRun`，运行面板显示「试运行，没有发送真实请求」 |
| 模拟 | 外贸报价示例、外贸·报价比较、等待事件的「模拟事件到达」、最优性复核的「模拟信息变动」 |
| 明确标注 | 模拟输出带 `simulated: true`，在运行面板的「模拟 / 试运行」区域单独展示 |
| 未连接 | 内部物流追踪在配置前保持禁用；不会展示猜测的船位或状态 |

「外贸报价示例（演示）」和「外贸·报价比较（演示）」是确定性的合成数据，
不是真实货代或承运人报价。真实承运人报价/追踪适配器属于后续集成工作。

---

## 快速开始

### 环境

- DSH `0.2.3-alpha.4` 或更高的 `0.2.x`
- Node.js 22+
- 浏览器需要支持 WebGL（离线地图）；不支持时会回退到内置 SVG 航线并给出提示

### 从源码构建

```bash
npm install
npm run build
```

也可以使用 pnpm：

```bash
pnpm install
pnpm build
```

构建会生成 Host 的 `lib/` 和客户端 bundle（`lib/client.js`、`lib/client.css`）。
离线地图资源已随仓库提交；只有重新生成地图时才需要 `npm run build:map`。

### 安装到 DSH

1. 打开 DSH Web 的**插件**页面，选择**添加插件**。
2. 输入本地路径：

   ```text
   link:<trade-flow-workbench 的绝对路径>
   ```

3. 确认安装 `dsh-trade-flow 0.2.0`，按提示重启 DSH。
4. 确认插件卡片上的开关已启用；如果安装后仍显示未启用，打开开关并再次重启。
5. 从侧边栏打开**流程工作台**。

从 GitHub 安装时，将仓库地址或打包后的插件包交给 DSH 插件管理器即可；
当前仓库默认分支为 `main`。

---

## 使用路径

1. **先看教学**：游客账户的「新手教学 · 账户与完整流程」覆盖了人工任务、审批、
   排他网关、并行、Agent、变量、日志和多结局。打开右侧检查器可看到每个节点的 schema。
2. **运行一次**：点击顶栏「运行」，按提示在收件箱提交表单/审批；
   观察顶部进度带、画布 HUD 和活动边。
3. **改一个节点**：选中节点，在右侧检查器修改字段；修改会自动保存（乐观 revision）。
4. **保存并发布**：「发布」会先做结构校验，再写入已发布版本。
5. **配置 Agent**：在 Agent 节点里选择工作模式、模型和推理强度，填写任务提示词、
   产物要求、交付格式与 JSON 交接字段；需要时打开「允许 Agent 提问」。
6. **接数据**：从信源拖入文件/HTTP/数据集节点，运行后在运行面板预览数据集并导出产物。
7. **登录 K**：在设置 → 账户与工具库中登录 `K` / `K`，查看外贸流程、物流择优与复盘、
   外贸节点和内置工具。游客与 K 的数据彼此隔离。

---

## API 与存储

Studio 的 Host API 全部位于：

```text
/trade-flow-studio/api
```

所有路由仅允许 DSH 所有者访问。主要路由：

| 方法 | 路由 | 用途 |
| --- | --- | --- |
| GET | `/bootstrap` | 流程、最近运行摘要、待处理任务 |
| GET | `/health` | 就绪状态与流程数量 |
| GET | `/models` | DSH 模型目录、推理强度与 agent preset |
| POST | `/files` | 上传 CSV/JSON/文本（原始 body，≤20MB） |
| GET | `/datasets` | 列出已解析数据集 |
| GET | `/datasets/:id` | 数据集元数据与预览 |
| GET | `/artifacts/:runId/:name` | 下载运行产物 |
| GET/POST | `/workflows` | 列出/创建流程 |
| GET/PATCH/DELETE | `/workflows/:id` | 读取/乐观更新/删除流程 |
| POST | `/workflows/:id/publish` | 校验并发布 |
| POST | `/workflows/:id/runs` | 启动运行 |
| GET | `/runs`、`/runs/:id` | 运行摘要与完整快照 |
| POST | `/runs/:id/cancel` | 取消运行 |
| POST | `/runs/:id/tasks/:taskId/decide` | 提交人工任务/审批 |
| POST | `/runs/:id/waits/:nodeId/receive` | 送达等待事件 |
| GET | `/tasks` | 当前账户的待处理任务 |
| POST | `/events` | 触发匹配的内部事件流程 |

更完整的引擎语义、存储布局和验收记录见
[docs/phase-9-studio.md](docs/phase-9-studio.md)。

---

## 架构与目录

```text
src/
├── host/
│   ├── studio/
│   │   ├── engine.ts        # 图执行、人工任务、等待、调度、恢复
│   │   ├── agent-runner.ts  # 真实 DSH Agent 会话与提问桥
│   │   ├── models.ts        # 模型目录与推理强度
│   │   ├── store.ts         # 流程/运行持久化
│   │   ├── accounts.ts      # 本地账户与会话
│   │   ├── data.ts          # CSV/JSON、数据集、文件、产物
│   │   └── api.ts           # owner-only 路由
│   └── ...
├── shared/
│   ├── studio.ts            # 数据模型与运行契约
│   ├── studio-registry.ts   # 31 个节点预设与结构优先布局
│   ├── studio-validate.ts   # 可运行/可发布校验
│   ├── studio-tools.ts      # 自定义工具与模板
│   ├── studio-agent.ts      # 模型目录契约
│   └── studio-data.ts       # 数据集/文件/产物契约
└── client/
    ├── StudioPage.tsx       # 页面控制器、自动保存、运行轮询
    ├── panel-size.ts        # 面板尺寸解析与夹紧
    ├── components/studio/   # 画布、节点、检查器、运行面板、收件箱、Agent 输出
    └── styles/              # Studio 视觉系统与响应式布局
```

- Host 通过 `dsh.bundle` 注册，客户端通过 `dsh.client` 加载。
- 客户端使用 React 19 + React Flow v12，esbuild 打包为 CJS。
- Markdown 预览使用 DSH 的 `@deepseek-ai/dsh-client-ui-primitives/client`。
- 图引擎按 `primitive` 分派（`event` / `router` / `call` / `end` / `human` / `agent` / `action`），
  不依赖具体 preset id，因此自定义工具与内置节点走同一套执行路径。

---

## 开发与测试

```bash
npm run typecheck:host
npm run typecheck:client
npm test
npm run build
npm run check:all
```

`npm run check:all` 会依次执行 Host/测试类型检查、完整测试、Host 构建、
客户端类型检查、再次测试和客户端构建。

当前基线：

- **36 个测试文件，274 项测试全部通过**
- Host 与客户端类型检查通过
- 客户端 bundle 构建通过
- 新增 `tests/panel-size.test.ts` 覆盖面板尺寸解析、夹紧与异常存储值

客户端改动后必须重新执行 `npm run build:client`，因为仓库中的 `lib/` 是构建产物；
发布前建议至少跑一次 `npm run check:all`。

---

## 参考项目与致谢

本项目的架构与交互参考了以下 DSH 社区项目。它们仅作为**只读参考**，
不是依赖、不安装、不构建、不运行；引用或改编代码前会遵循各仓库的 LICENSE。
无 LICENSE 或 AGPL 的项目只借鉴思路，不复制代码。

| 参考项目 | 来源 | 许可 | 主要参考点 |
| --- | --- | --- | --- |
| dsh-superagent | [deepseek-ai/dsh-superagent-prototype](https://github.com/deepseek-ai/dsh-superagent-prototype) | MIT | Policy/Mandate/Ticket/Executor、人工复核、暂停恢复、审计与面板信息架构 |
| dsh-approval-inbox | [Aily-DSH/dsh-approval-inbox](https://github.com/Aily-DSH/dsh-approval-inbox) | MIT | 非阻塞审批队列、收件箱角标、一次性凭据、批准后重试 |
| dsh-approval-preflight | [Making-acid/dsh-approval-preflight](https://github.com/Making-acid/dsh-approval-preflight) | MIT | 逐节点批准、影响范围、挂起续跑、节点审计 |
| dsh-approval-gate | [moon09300731/dsh-approval-gate](https://github.com/moon09300731/dsh-approval-gate) | MIT | 工具权限自动审批门、危险操作转人工、快照/撤销（安全边界参考） |
| dsh-deferred-approvals | npm `dsh-deferred-approvals@0.4.4` | MIT | 非阻塞审批、定时提问、批准后重试的轻量实现 |
| biz-ai | [ITC-cloud-soft/biz-ai](https://github.com/ITC-cloud-soft/biz-ai) | Apache-2.0 | 通过聊天/卡片回写业务审批、按员工权限回答 |
| dsh-auto-workflow | [lyingloong/dsh-auto-workflow](https://github.com/lyingloong/dsh-auto-workflow) | MIT | 持久并发节点图、human/gate/fanout/join/subworkflow、恢复 |
| dsh-workflow-canvas | [Wasabi2575/dsh-workflow-canvas](https://github.com/Wasabi2575/dsh-workflow-canvas) | MIT | 暂停拍板、条件分支/回环、节点级模型配置、右键/自动布局 |
| dsh-workflow-orchestrator | [czyt1988/dsh-workflow-orchestrator](https://github.com/czyt1988/dsh-workflow-orchestrator) | MIT | 左侧节点库 + 画布 + 属性 + 运行日志、真实 DSH 会话、动作 dry-run |
| dsh-task-dag | [LeemanCheung/dsh-task-dag](https://github.com/LeemanCheung/dsh-task-dag) | MIT | fit/pan/drag DAG、节点导航、reduced-motion |
| dsh-knj-workflow | [yangdongzhen590/dsh-knj-workflow](https://github.com/yangdongzhen590/dsh-knj-workflow) | 仓库无 LICENSE 文件 | 图编辑器、阶段断点、失败重跑、AI 对话改图（只借思路） |
| omnimux-client | [omnimux-ai/omnimux-client](https://github.com/omnimux-ai/omnimux-client) | AGPL-3.0 | React Flow 无限画布、子图调度、断点恢复、Agent 画布操作（只借思路） |
| dsh-comfyui-canvas | npm `dsh-comfyui-canvas@2.0.0` | MIT | 将 ComfyUI 画布/工作流作为 DSH 分屏集成参考 |

另外参考了以下开源库与官方资源：

- [React Flow (@xyflow/react)](https://github.com/xyflow/xyflow) — 画布、节点、连线与交互
- [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) — 离线地图渲染
- [PMTiles](https://github.com/protomaps/PMTiles) 与 [Protomaps basemaps](https://github.com/protomaps/basemaps) — 离线瓦片与底图样式
- [searoute-ts](https://github.com/mayur-dwivedi/searoute-ts) — 基于 Eurostat 海上网络的航线计算
- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) — 插件运行时、Agent 服务、模型目录与 UI primitives
- DSH 工作区 `.agents/skills` 与客户端 UI/UX 规范 — 交互、响应式与视觉一致性

参考仓库的版本/commit 快照记录于 2026-12-07；后续以上游为准。

---

## 已知边界

- 外贸报价示例、报价比较是确定性演示，不是真实货代/承运人报价；真实报价与船位适配器尚未接入。
- 内部物流追踪需要客户提供系统 URL、认证方式和响应样例；在此之前保持禁用，不猜测船位、航线或状态。
- 不支持任意图回边和无界 While/Until；请使用有界 ForEach 或子流程。
- 每个流程一个信源；单文件上传上限 20MB，解析上限 10 万行；暂不支持分块/流式大文件。
- 每个流程同时只允许一个活动运行；定时触发状态保存在内存中，Host 重启后重置。
- Agent 提问是实时会话：Host 重启后无法恢复，相关运行会明确失败。
- Agent 的审批策略固定为 `never`；如需业务审批，请在 Agent 前放置人工审批节点。
- 自定义工具只支持 log / HTTP / Agent 三种实现，不支持任意脚本执行；没有凭据存储。
- 内置外贸节点是静态注册类型，不能在工具编辑器中修改；可以创建并编辑自定义工具。
- 没有撤销/重做、模板市场或旧版流程模型的导入导出。
- 本地账户是业务档案而非多租户安全边界；DSH 路由仍然只允许所有者访问。

---

## 许可

本仓库当前未附带 `LICENSE` 文件。如需在其它项目中复用代码，请先联系仓库作者确认授权。
上文列出的参考项目分别遵循其原有许可证；本项目不会复制无许可证或 AGPL 项目的代码。

---

**流程工作台 / Flow Studio** — 让每一条业务流程都看得见、跑得动、查得清。
