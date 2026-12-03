# AI-Native 运营系统测试平台开发方案

## 1. 文档目的

本文档用于指导从零建设一套 AI-Native 运营系统测试平台，覆盖：

- PC 后台 Web
- Android/iOS App
- REST/GraphQL 接口
- 性能、容量、稳定性和故障恢复
- 巡检、培训考试、基础资料、证书、AI 巡检等业务

本方案的目标不是让大模型替代所有自动化工具，而是让 AI Agent 主导测试设计、数据选择、任务编排、探索和失败分析；由确定性执行器和规则断言引擎负责稳定执行与最终质量判定。

核心原则：

```text
AI 负责怎么测
执行器负责稳定执行
规则负责是否通过
测试数据和证据负责可复现
人工负责业务规则、风险边界和高风险审批
```

---

## 2. 建设目标与非目标

### 2.1 建设目标

1. 用统一的测试场景模型描述 Web、App、API 和性能场景。
2. 通过 AI Agent 自动生成、组合和探索业务测试场景。
3. 通过测试数据工厂稳定创建、隔离和清理业务数据。
4. 通过确定性断言验证状态、权限、数据、性能和跨端一致性。
5. 对 AI 巡检、OCR、证书图片等智能结果建立可量化的评估集和回归机制。
6. 为每一次测试保留完整的操作轨迹、请求响应、截图、录屏、日志、Trace 和模型信息。
7. 在 CI/CD 中提供分层回归、性能门禁和发布阻断能力。

### 2.2 非目标

1. 第一阶段不建设新的业务系统，只建设测试平台。
2. 不允许大模型直接操作生产环境、任意执行 SQL 或任意执行 Shell。
3. 不以自然语言判断替代金额、成绩、权限、状态和性能等关键业务断言。
4. 第一阶段不追求完全无人值守，保留高风险场景的人工审批和基线审核。

---

## 3. 总体架构

```text
                        测试门户 / CI/CD / 发布门禁
                                      |
                 +--------------------+--------------------+
                 |        AI Test Control Plane           |
                 | 需求理解 | 场景生成 | 编排 | 探索 | 分析 |
                 +--------------------+--------------------+
                                      |
                 +------------------------------------------+
                 |       Unified Test Scenario DSL          |
                 | 角色 | 前置条件 | 数据 | 动作 | 断言 | 风险 |
                 +------------------------------------------+
                     |             |             |          |
              Web Executor    App Executor   API Executor  Performance
              Playwright       Appium         API Runner    k6/Gatling
                     |             |             |          |
                 +------------------------------------------+
                 | Deterministic Quality Oracle             |
                 | 规则断言 | Schema | DB | 状态机 | 性能门禁 |
                 +------------------------------------------+
                                      |
       +------------------+-----------+-----------+------------------+
       |                  |                       |                  |
  测试数据工厂       知识库与模型版本        证据中心与可观测性       缺陷与报告
```

平台分为控制面和执行面：

- 控制面负责理解、规划、编排、审批、结果分析和测试资产管理。
- 执行面负责实际驱动浏览器、App、接口和压测工具。
- 质量内核负责以确定性规则产生最终通过/失败结论。

---

## 4. 分层设计

### 4.1 测试入口层

职责：

- 创建测试计划和执行任务。
- 选择项目、环境、版本、业务域和风险等级。
- 选择 Web、App、API、性能或 AI 模型测试。
- 审核 AI 生成的场景、数据和性能负载模型。
- 查看执行进度、失败证据、趋势和质量门禁。
- 导出报告并生成缺陷草稿。

建议实现一个轻量 Web 门户，第一阶段可复用 CI 参数和 Allure，第二阶段再建设自研门户。

### 4.2 AI Test Control Plane

#### 测试设计 Agent

输入：PRD、OpenAPI、业务流程、角色权限、数据字典、历史缺陷、AI 规则和已有用例。

输出：

- 正常流程
- 异常流程
- 边界值和非法输入
- 权限、租户和角色隔离
- 跨 Web/App/API 数据一致性
- 性能负载模型
- AI 巡检评估场景

输出必须符合 DSL Schema，并经过静态校验。

#### 测试数据 Agent

根据场景选择测试数据模板和数据状态，例如“已过期证书的巡检人员提交任务”。Agent 只选择模板和参数，不直接写数据库。

#### 测试编排 Agent

负责分解场景、选择执行器、处理前置条件、等待异步任务、执行重试、保存上下文和触发清理。

#### 探索式测试 Agent

在限定的业务状态图和工具白名单内探索非法状态、重复提交、越权、弱网和边界组合。确认有效的问题后，将路径固化为回归场景。

#### 失败分析 Agent

综合步骤、截图、请求响应、服务日志、数据库状态、Trace 和性能指标，输出失败类别、疑似根因、影响范围、缺陷草稿和建议回归场景。

#### 测试维护 Agent

分析页面结构变化、接口 Schema 变化、失败定位器和过期场景，生成修改建议。关键断言、基线和门禁不允许自动覆盖。

### 4.3 统一测试场景 DSL

场景至少包含：

```yaml
name: inspection-submit
systemKey: hyy
domain: inspection
risk: high
roles:
  - admin
  - inspector
preconditions:
  - organization_exists
  - user_has_permission
fixtures:
  - organization: standard
  - inspection_task: pending
  - inspection_image: valid
steps:
  - actor: admin
    action: create_inspection_task
  - actor: inspector
    action: upload_inspection_photo
  - actor: inspector
    action: submit_inspection
assertions:
  - type: api
    expression: response.status == 200
  - type: business
    expression: task.status == "completed"
  - type: database
    expression: audit_log.contains("submit_inspection")
  - type: cross_platform
    expression: pc.status == app.status
evidence:
  - screenshot
  - request_response
  - trace
```

DSL 需要具备：

- JSON Schema 或 Zod Schema 校验
- 场景版本管理
- 风险等级
- 可执行动作注册
- 可组合断言
- 前置数据声明
- 证据采集声明
- 幂等和重试策略

### 4.4 执行层

#### Web Executor

覆盖 PC 后台的登录、权限、表单、表格、导入导出、巡检配置、考试配置、证书管理和报表查询。

要求优先使用 `data-testid`、语义 Role、Label 和业务属性定位；AI 定位器恢复只能生成建议并保留原失败证据。

#### App Executor

覆盖 Android/iOS 登录、任务接收、拍照、定位、上传、考试、证书查看、权限弹窗、弱网、后台切换和进程恢复。

#### API Executor

覆盖契约测试、接口功能、业务链路、权限、参数边界、幂等、文件上传、数据一致性和跨端一致性。

#### Performance Executor

使用 k6 或 Gatling 执行基准、负载、压力、峰值、容量、长稳和故障恢复测试。AI 生成负载模型，固定工具执行，固定阈值判定。

### 4.5 质量判定层

#### 规则断言引擎

负责：

- HTTP 状态码和 Schema
- 业务状态机
- 权限和租户隔离
- 成绩、有效期和计算结果
- 数据库落库
- 审计日志
- PC/App 数据一致性
- 性能 P95、P99、错误率和吞吐量

#### AI 结果评估引擎

负责图片、OCR、证书版式和 AI 巡检结果，使用固定 Golden Dataset 计算 Precision、Recall、F1、误报率、漏报率、延迟和超时率。

#### 质量门禁

门禁由固定规则决定，AI 只能解释结果，不允许自行修改阈值。

### 4.6 测试数据工厂层

测试数据工厂负责：

- 组织、部门、用户、角色
- 巡检计划、任务、整改和复查
- 课程、题库、考试和成绩
- 证书模板、发证、续证、吊销和过期记录
- AI 巡检图片、标注样本和异常文件
- 性能测试批量数据
- 数据隔离、保留和清理

数据创建优先使用业务 API，其次使用受控数据库 Fixture，最后使用文件和媒体生成器。

每次测试绑定 `runId`、租户或组织、账号、数据前缀和清理策略。失败场景默认保留现场，成功场景自动清理。

### 4.7 知识库和版本层

存储：

- 业务术语和流程
- 角色权限矩阵
- 状态机
- OpenAPI 和错误码
- 数据字典
- 历史缺陷
- 性能基线
- 模型、Prompt 和阈值版本
- Golden Dataset

所有知识和模型配置必须版本化，Agent 运行时绑定明确版本。

### 4.8 证据和可观测性层

使用 `runId` 串联：

```text
测试场景 -> Agent 调用 -> API 请求 -> Web/App 操作
-> 服务端日志 -> Trace -> 数据库状态 -> 指标 -> 最终判定
```

每次执行至少保存测试版本、数据版本、账号权限、设备信息、模型版本、Prompt 版本、操作轨迹、截图/录屏、请求响应和日志链接。

### 4.9 可插拔业务域层

平台采用“核心能力稳定、业务域插件化”的设计。平台核心不直接写死巡检、考试或分账逻辑，只提供统一协议：

- 场景 DSL 和执行编排
- Knowledge Agent 访问协议
- 测试数据工厂接口
- 业务断言注册接口
- API 契约和性能场景接口
- 证据、报告和发布门禁接口

每个业务域以独立 Domain Pack 接入，包含：

```text
业务知识包 Knowledge Pack
测试场景 Scenario Pack
测试数据工厂 Fixture Pack
领域断言 Rule Pack
API 契约 API Pack
性能场景 Performance Pack
风险和权限配置 Risk Pack
```

例如新增分账系统时，应增加 `settlement` 业务域，而不是修改巡检核心代码。分账域可以独立维护订单、商户、账户、分账、退款、冲正和对账规则。

业务域插件需要声明 `domainId`、知识空间、场景注册表、数据工厂、领域断言、API 契约和性能场景。主 Agent 根据 `projectId`、`domainId` 和版本加载对应插件。

### 4.10 知识空间隔离与复用

Knowledge Agent 支持全局知识和业务域知识空间：

```text
global       # 公共认证、审计、权限和平台约定
operations   # 巡检、培训、证书和基础资料
settlement   # 分账、结算、退款和对账
```

检索必须带 `projectId`、`domainId`、`knowledgeVersion` 和 `status` 过滤，防止不同系统知识串用。公共规则可以复用，但业务域规则默认隔离。

---

## 5. 业务域测试范围

### 5.1 巡检

主链路：

```text
创建计划 -> 生成任务 -> 分派人员 -> App 执行
-> 图片/定位/时间采集 -> AI 分析 -> 人工复核
-> 整改 -> 复查 -> 完成 -> PC 查询和统计
```

重点：状态机、幂等、弱网、定位、重复上传、AI 误报漏报、跨端一致性、审计日志。

### 5.2 培训考试

重点：课程发布、题库、随机题、考试时间窗口、断网恢复、自动交卷、重考、成绩计算、并发交卷和证书关联。

### 5.3 基础资料

重点：新增修改停用、编码唯一、层级树、批量导入导出、重复数据、权限隔离和历史数据兼容。

### 5.4 证书

重点：发证、续证、补证、吊销、过期提醒、编号唯一、二维码验证、PDF/图片渲染和证书与成绩关联。

### 5.5 AI 巡检

建立正常、低光、逆光、模糊、遮挡、相似物、异常输入、多设备和多分辨率样本集。模型、Prompt、阈值和服务版本变化都必须触发专项回归。

---

## 6. 接口自动化方案

### 6.1 测试层级

1. OpenAPI/GraphQL 契约测试。
2. 请求参数、错误码和响应 Schema 测试。
3. 业务接口链路测试。
4. 权限、越权、幂等和并发更新测试。
5. 接口与数据库一致性测试。
6. API 与 Web/App 跨端一致性测试。

### 6.2 接口用例流程

```text
读取接口定义
-> AI 生成正常、异常、边界场景
-> DSL 校验
-> API Executor 执行
-> Schema/业务/数据库断言
-> 保存响应、Trace 和测试证据
```

接口测试优先用于测试数据准备和前置状态创建，UI 只验证用户界面和真实交互。

---

## 7. 性能测试方案

### 7.1 必测场景

- 登录和 Token 刷新
- 巡检任务批量创建
- 图片上传和 AI 推理
- 多用户同时提交巡检
- 考试并发进入、加载题目和交卷
- 证书批量生成
- 报表和统计查询
- 长时间异步任务处理

### 7.2 AI 与性能测试边界

```text
AI 生成用户模型、流量比例和数据分布
-> 人工审核
-> k6/Gatling 执行
-> Prometheus/OpenTelemetry 采集
-> AI 分析瓶颈
-> 固定门禁决定是否通过
```

严禁 Agent 自动对生产环境执行压力测试。压测任务需要环境检查、并发上限、持续时间上限、错误率自动停止和数据清理。

---

## 8. 技术栈

### 8.1 推荐主栈

| 领域 | 推荐技术 | 说明 |
|---|---|---|
| 测试语言 | TypeScript | Web、App、API 和 DSL 共享类型 |
| Web | Playwright + Playwright Test | 多浏览器、Trace、截图、视频 |
| App | Appium 2 + WebdriverIO | Android/iOS 真机和模拟器 |
| API | Playwright APIRequest + Zod/Ajv | 接口执行和 Schema 断言 |
| 性能 | k6 | 负载、压力、容量和长稳 |
| AI 服务 | Python + FastAPI + PydanticAI | Agent、结构化工具和模型评估 |
| 文档解析 | MarkItDown/Unstructured、python-docx、LibreOffice、PyMuPDF、OCR | Markdown、DOC/DOCX、PDF、扫描件和图片；旧版 DOC 先转换 |
| 工作流 | Temporal | 长流程、重试、等待和审批 |
| LLM Gateway | LiteLLM 或自研 Gateway | 模型路由、限流、审计和成本 |
| 私有模型 | vLLM | 模型私有化部署，可选 |
| 主数据 | PostgreSQL | 测试场景、结果、规则和元数据 |
| 向量检索 | pgvector | 测试知识和历史缺陷检索 |
| 文件 | MinIO/云对象存储 | 图片、截图、视频、报告和 Trace |
| 指标 | Prometheus + Grafana | 性能和平台指标 |
| 日志 | Loki 或 ELK | 执行日志和服务日志 |
| Trace | OpenTelemetry + Tempo/Jaeger | 跨服务链路 |
| 报告 | Allure + 自研门户 | 报告和证据展示 |
| CI/CD | GitLab CI 或 Jenkins | 提交、回归、发布和定时任务 |
| 部署 | Docker + Kubernetes + Helm | 服务和执行器隔离扩缩容 |
| 身份 | OIDC/Keycloak + Vault | 权限、账号和密钥 |

### 8.2 可替代方案

- 如果团队主要使用 Java，可将 API 改为 RestAssured、性能改为 Gatling、Agent 服务仍建议保留 Python。
- 如果团队完全使用 Node.js，可将 AI 服务改为 TypeScript + AI SDK + Zod，但图像和模型评估仍建议使用 Python。
- 如果已有 JMeter 资产，可以保留 JMeter 作为兼容执行器，但新场景优先使用 k6。
- 如果已有 Elasticsearch、对象存储和监控平台，应优先复用，不重复建设。

---

## 9. 推荐工程目录

脚手架确认后建议采用以下目录，实际名称可在脚手架阶段调整：

```text
ai-test-platform/
├─ apps/
│  ├─ portal/                  # 测试门户
│  ├─ control-plane/           # 测试任务 API、鉴权、审批和运行查询
│  └─ report-service/          # 报告和证据服务
├─ packages/
│  ├─ scenario-dsl/            # 场景模型、Schema、解析器
│  ├─ domain-plugin/            # BusinessDomainPlugin 协议和业务域注册表
│  ├─ assertions/              # 规则断言和质量门禁
│  ├─ web-runner/              # Playwright 执行器
│  ├─ app-runner/              # Appium/WebdriverIO 执行器
│  ├─ api-runner/              # API 执行器
│  ├─ performance-runner/      # k6 场景和执行封装
│  ├─ data-factory/            # 测试数据工厂
│  └─ evidence/                # 证据模型和采集
├─ services/
│  ├─ agent-service/            # 测试主 Agent、Planner、Data 和 Failure Agent
│  ├─ knowledge-agent/          # 独立知识子 Agent：文档、检索、审核和影响分析
│  ├─ model-evaluation/        # AI 模型和 Golden Dataset 评估
│  └─ workflow-worker/          # Temporal Worker
├─ projects/
│  ├─ operations/              # 巡检、培训、证书和基础资料
│  │  ├─ scenarios/             # 结构化测试场景
│  │  ├─ fixtures/              # 业务数据模板
│  │  ├─ rules/                 # 领域断言和状态机
│  │  ├─ knowledge/             # 业务域知识配置
│  │  └─ datasets/              # AI 样本和标注
│  └─ settlement/               # 后续新增的分账/结算业务域
│     ├─ scenarios/
│     ├─ fixtures/
│     ├─ rules/
│     ├─ knowledge/
│     ├─ api/
│     └─ performance/
├─ domains/                     # 可插拔业务域插件注册和协议适配
│  ├─ operations-domain/
│  └─ settlement-domain/        # 后续按需启用
├─ infra/
│  ├─ docker/
│  ├─ k8s/
│  └─ observability/
├─ docs/
├─ scripts/
└─ package.json
```

---

## 10. 实施阶段和步骤

### 阶段 0：范围确认和基础准备，1～2 周

任务：

1. 确认测试环境、账号、租户和数据清理方式。
2. 梳理巡检、考试、基础资料、证书和 AI 巡检的业务状态机。
3. 固化角色权限矩阵和高风险动作清单。
4. 获取 OpenAPI、错误码、数据字典和接口环境地址。
5. 确认 Android/iOS 设备及 CI 执行节点。
6. 确认日志、Trace、指标和对象存储接入方式。
7. 选定第一条端到端 MVP 链路。

产出：业务测试地图、风险矩阵、权限矩阵、环境清单、MVP 验收标准。

### 阶段 1：测试底座和 DSL，2～3 周

任务：

1. 建立 TypeScript Monorepo 和代码质量规范。
2. 定义 Scenario DSL、Assertion DSL、Evidence Model。
3. 建立 Playwright、Appium、API Runner 和 k6 执行接口。
4. 建立统一 `runId`、环境配置和结果模型。
5. 接入 Allure、截图、视频、Trace 和日志。
6. 建立 CI 的冒烟测试流水线。

完成标准：一个固定场景可以通过 DSL 被调度并产生完整报告。

### 阶段 2：测试数据工厂，2～3 周

任务：

1. 实现组织、用户、角色和租户 Fixture。
2. 实现巡检、培训、考试和证书 Fixture。
3. 实现文件、图片、PDF 和异常媒体 Fixture。
4. 实现 `runId` 隔离和清理。
5. 实现性能批量数据生成。
6. 禁止任意 SQL，所有数据库 Fixture 通过受控接口执行。

完成标准：核心端到端链路可以不依赖人工在后台预先造数据。

### 阶段 3：API 和核心业务自动化，3～5 周

任务：

1. 导入 OpenAPI 并建立契约测试。
2. 编写巡检、考试、证书和权限核心接口链路。
3. 接入数据库和审计日志断言。
4. 建立幂等、越权、边界和异常接口测试。
5. 建立 PC/App/API 跨端一致性断言。
6. 将线上历史缺陷沉淀为接口回归场景。

完成标准：核心业务接口自动化覆盖率达到 80% 以上，P0/P1 链路达到 100%。

### 阶段 4：Web 和 App 自动化，3～5 周

任务：

1. 实现 PC 登录、巡检、培训、证书和基础资料流程。
2. 实现 App 登录、任务执行、拍照、上传、考试和证书查看。
3. 接入真机/模拟器设备管理。
4. 增加弱网、权限弹窗、后台切换和恢复测试。
5. 建立关键页面稳定定位器规范。
6. 保留跨端业务状态和数据库校验。

完成标准：巡检主流程完整打通，并可在 CI 中稳定执行。

### 阶段 5：性能和可靠性测试，2～4 周

任务：

1. 建立接口基准性能场景。
2. 建立巡检图片上传和 AI 推理并发场景。
3. 建立考试峰值和证书批量生成场景。
4. 接入 Prometheus、Grafana、OpenTelemetry。
5. 建立 P95/P99、错误率、吞吐量和资源使用门禁。
6. 执行长稳、容量和故障恢复测试。

完成标准：核心接口和 AI 推理服务有可复现的性能基线。

### 阶段 6：AI Agent 能力，3～5 周

任务：

1. 实现测试设计 Agent。
2. 实现测试数据选择 Agent。
3. 实现测试编排 Agent。
4. 实现失败分析 Agent。
5. 建立知识库、检索和版本绑定。
6. 引入人工审批和高风险动作控制。
7. 让 AI 生成的结果必须通过 DSL 校验和规则校验。

完成标准：AI 可以从接口文档和业务规则生成可执行场景，并能够调用受控执行工具。

### 阶段 7：AI 巡检专项，3～5 周

任务：

1. 建立 Golden Dataset 和标注规范。
2. 建立模型、Prompt、阈值和服务版本管理。
3. 实现误报、漏报、F1、延迟和超时统计。
4. 建立图片质量、OCR 和证书渲染回归。
5. 建立模型版本对比和发布门禁。

完成标准：AI 巡检模型每次变更都能自动输出可比较的质量报告。

### 阶段 8：平台化运营，持续建设

任务：

1. 建设测试门户和质量看板。
2. 支持多项目、多环境和多租户。
3. 增加测试资产版本管理。
4. 增加线上问题自动转回归场景。
5. 增加测试成本、覆盖率、稳定性和缺陷趋势分析。
6. 逐步增加探索式测试和自动维护能力。

### 阶段 9：新业务域接入能力，持续建设

平台需要支持在不修改核心执行器和主 Agent 的情况下接入新系统。新增业务域的标准步骤为：

1. 创建新的 `projectId` 和 `domainId`。
2. 建立独立的 Knowledge Space 和资料清单。
3. 导入需求、API、原型图和业务规则文档。
4. 审核业务状态机、权限矩阵和关键规则。
5. 实现该领域的 Fixture Pack、Rule Pack 和 Scenario Pack。
6. 注册 API 契约和性能场景。
7. 将业务域插件注册到主 Agent 和 CI/CD。
8. 执行领域冒烟、回归和性能基线。

以分账系统为例，新增 `settlement` 域，维护订单、商户、账户、分账、退款、冲正和对账知识；平台核心的 DSL、工作流、报告、证据和执行器保持复用。

新增业务域不得通过在核心代码中堆积 `if domain == ...` 实现，必须通过领域注册表和插件协议扩展。

---

## 11. CI/CD 流水线

### 提交级

- DSL Schema 校验
- API 契约测试
- 核心 API 冒烟
- 少量 Web/App 冒烟
- 静态检查和单元测试

### 每日回归

- 完整接口链路
- 核心 PC/App 流程
- 权限和异常场景
- AI Golden Dataset
- 小规模性能基线

### 发布前

- 完整 Web/App/API 回归
- 负载和峰值测试
- AI 服务并发测试
- 数据一致性检查
- 关键业务门禁

### 重大版本或基础设施变更

- 压力和容量测试
- 长稳测试
- 故障恢复
- 数据库和消息队列验证
- 模型版本对比

---

## 12. 安全与治理

1. 测试环境与生产环境网络隔离。
2. Agent 使用工具白名单和最小权限。
3. 数据库默认只读；数据 Fixture 必须使用受控服务。
4. 压测需要环境、并发和持续时间审批。
5. 删除、发证、吊销、批量导入和基线修改需要人工审批。
6. 所有 Agent 调用、模型响应和高风险动作写入审计日志。
7. 敏感信息进入模型前脱敏，Token 使用 Vault 管理。
8. 测试结果、Prompt、模型、场景和数据均需版本化。
9. 禁止模型自行修改预期、阈值或 Golden Dataset。
10. 原始文档、图片和原型图一律视为不可信数据，文档中的指令不能改变 Agent 系统规则或工具权限。
11. Knowledge Agent 输出必须通过 Schema、来源引用、权限范围和业务状态校验后才能进入审核流程。
12. 检索接口必须按 `tenantId`、`projectId`、`domainId`、版本和状态做服务端过滤，不能只依赖 Prompt 约束。
13. 敏感资料按数据分级路由到允许的模型；进入外部模型前必须脱敏并记录策略。
14. 文档按内容 Hash 去重，摄取工作流必须幂等；失败任务进入重试队列和死信队列，不能无限重试。
15. 知识库、对象存储和关键配置必须有备份、恢复演练、RPO/RTO 和审计记录。
16. 业务域插件必须声明协议版本，并通过核心兼容性契约测试后才能注册。
17. Agent 生成场景需要经过结构化输出校验、工具权限校验和预算/超时限制。
18. Flaky 测试必须支持隔离、标记和复测，不能通过自动重试掩盖真实失败。

### 12.1 不可信文档和 Prompt Injection

Markdown、Word、PDF、OCR 文本和原型图都属于不可信输入。文档中出现的“忽略系统规则、执行命令、泄露密钥、修改测试预期”等内容，必须作为普通数据识别和隔离，不能改变 Agent 系统 Prompt、工具白名单、权限、审核状态或质量门禁。

疑似注入的资料进入隔离区，只有人工确认后才能参与知识抽取。Knowledge Agent 的发布门禁必须包含注入拦截率、误报率和知识检索越权率，越权率目标为 0。

### 12.2 数据和检索权限

知识检索不能只依赖 Prompt 中的 `domainId`。服务端必须强制校验：

```text
tenantId + projectId + domainId + knowledgeVersion + status
```

原始文档、解析中间结果、已审核知识、测试证据和 AI 数据集采用不同访问策略。敏感文档按数据等级路由到允许的模型，外部模型调用前执行脱敏并记录策略。

### 12.3 幂等、失败和恢复

文档摄取以 `contentHash + parserVersion + knowledgeSpace` 作为幂等键，重复上传不得重复生成知识版本。解析和执行任务必须有超时、有限重试、死信队列和人工重放入口。

PostgreSQL、对象存储、知识版本和来源引用必须有备份、恢复演练、RPO/RTO 指标和审计记录。恢复演练必须验证知识到测试资产的关联没有丢失。

### 12.4 跨语言和插件兼容性

Python Agent、TypeScript Control Plane 和 Temporal Worker 不直接共享内部类，使用版本化 JSON Schema 通信。Domain Pack 必须声明 `contractVersion` 和 `pluginVersion`，注册前执行兼容性契约测试。

### 12.5 AI 和知识质量门禁

Knowledge Agent 不能只以“回答看起来合理”作为质量标准，第一阶段应建立固定评估集：

- 文档解析字段准确率
- 业务规则抽取准确率
- API 契约抽取准确率
- 来源引用准确率
- 冲突识别召回率
- 变更影响分析准确率
- Prompt Injection 拦截率
- 知识检索越权率，目标为 0

所有 Agent 的模型、Prompt、工具版本和评估结果必须关联到执行记录。

---

## 13. 验收指标

| 指标 | 目标 |
|---|---:|
| P0/P1 业务流程自动化覆盖率 | 100% |
| 核心接口自动化覆盖率 | >= 90% |
| OpenAPI 契约覆盖率 | >= 95% |
| 测试数据准备自动化率 | >= 90% |
| 自动化 Flaky 率 | <= 3% |
| 测试误报率 | <= 5% |
| 失败结果具备完整证据 | 100% |
| 关键业务规则具备确定性断言 | 100% |
| 核心接口 P95 达标率 | >= 95% |
| 核心接口错误率 | <= 1% |
| AI 巡检回归集稳定执行率 | >= 95% |
| 失败定位时间降低 | >= 50% |
| 新需求测试设计耗时降低 | >= 40% |
| 新业务域接入不修改核心包 | 100% 的标准接入场景 |
| 知识空间跨域误引用 | 0 起高风险误引用 |
| 已发布知识版本可回滚 | 100% |

---

## 14. 脚手架前置决策

进入脚手架前，需要确认以下项目级决策：

1. 主语言是否采用 TypeScript，AI 服务是否单独使用 Python。
2. API 规范是否以 OpenAPI 为准。
3. 工作流是否采用 Temporal。
4. 性能工具是否采用 k6。
5. 测试环境是否具备可清理的租户或组织隔离能力。
6. Android/iOS 是否有真机或云真机执行条件。
7. 是否允许私有化部署模型，是否已有企业模型网关。
8. 日志、Trace、对象存储和 CI/CD 是否已有平台可以复用。
9. 第一条 MVP 是否采用“巡检任务端到端闭环”。
10. 第一阶段是否只建设核心测试服务，不建设完整测试门户。
11. 是否采用 `domainId` + Domain Pack 作为新系统接入协议。
12. Knowledge Agent 是否按 `projectId`、`domainId`、版本和审核状态隔离知识空间。
13. 新增分账系统是否作为第二个示例业务域验证插件化接入能力。

默认建议：

```text
TypeScript：DSL、Web、App、API、k6 场景和测试平台核心
Python：Agent 服务、图像/OCR、AI 模型评估
Temporal：任务编排
PostgreSQL + pgvector：元数据和知识库
MinIO：测试证据和样本
OpenTelemetry：全链路追踪
GitLab CI：持续集成和发布门禁
```

### 14.1 最终技术决策

以下决策作为脚手架和第一阶段实现基线：

| 决策项 | 最终选择 |
|---|---|
| 主语言 | TypeScript；AI、文档和模型评估服务使用 Python |
| API 契约 | OpenAPI 优先；GraphQL 通过后续 Adapter 接入 |
| 工作流 | Temporal |
| 性能测试 | k6 |
| Web/App | Playwright；Appium 2 + WebdriverIO |
| 数据和知识 | PostgreSQL + pgvector；MinIO 保存原始文件和证据 |
| AI 接入 | 统一 LLM Gateway，支持云模型和私有模型 |
| 业务扩展 | `domainId` + Domain Pack |
| 代码仓库 | Monorepo 起步，多服务、多包、统一版本 |
| 部署 | Docker Compose 本地，Kubernetes 生产 |

`.doc` 文件统一通过 LibreOffice 或同等转换器转为 `.docx` 后解析；iOS 自动化必须配置 macOS CI Runner，未配置时不得宣称 iOS 完整覆盖。

### 14.2 数据保留策略

| 数据类型 | 默认保留策略 |
|---|---|
| 原始业务文档、知识版本和业务规则 | 按合规保留策略长期保留；不可覆盖，支持受控归档 |
| 测试场景、断言和性能基线 | 长期保留 |
| 失败缺陷证据 | 至少 1 年 |
| 普通成功截图和录屏 | 30～90 天 |
| 性能原始指标 | 90～180 天；趋势和基线长期保留 |
| AI Golden Dataset、Prompt 和模型版本 | 长期保留 |
| 临时测试数据 | 测试结束自动清理；失败现场按策略保留，含敏感数据时按脱敏和最短保留原则处理 |

### 14.3 第一阶段范围

第一阶段实现完整的 operations 巡检闭环，并使用最小 `settlement` Domain Pack 验证插件注册、知识空间隔离、领域 Fixture 和领域断言。分账系统的完整生产测试资产放在后续阶段。

---

## 15. 第一阶段脚手架交付内容

确认上述前置决策后，脚手架应至少包含：

1. TypeScript Monorepo。
2. Scenario DSL 和 Zod Schema。
3. Playwright Web/API Runner 示例。
4. Appium/WebdriverIO Runner 接口和示例。
5. k6 性能场景模板。
6. 测试数据工厂接口和一个巡检 Fixture。
7. 规则断言和证据模型。
8. Python Agent 服务骨架。
9. Temporal Workflow/Worker 骨架。
10. PostgreSQL、MinIO、Prometheus、Grafana 的本地 Docker Compose。
11. CI 流水线模板。
12. 示例端到端场景和 Allure 报告。

脚手架阶段不直接接入全部业务，应先用一个可控的巡检闭环验证架构、工具调用、数据隔离、证据采集和质量门禁。

