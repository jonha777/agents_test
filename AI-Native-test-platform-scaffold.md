# AI-Native 测试平台脚手架方案

## 1. 脚手架定位

本脚手架用于建设 AI-Native 运营系统测试平台，覆盖：

- PC 后台 Web
- Android/iOS App
- REST/GraphQL 接口
- 性能、容量和稳定性测试
- 巡检、培训考试、基础资料、证书和 AI 巡检业务

第一版脚手架的目标是打通一条可运行的端到端测试链路：

```text
业务文档/接口契约/原型图
 -> Knowledge Agent
 -> 已审核结构化知识
 -> 结构化测试场景
 -> 测试数据工厂
 -> AI/Temporal 编排
 -> API/Web/App 执行器
 -> 确定性断言
 -> 证据采集
 -> 报告和失败分析
```

第一版不直接接入全部业务，也不追求完全无人值守，重点验证平台协议、执行器、数据、证据和质量门禁是否能够协同工作。

---

## 2. 推荐技术基线

| 领域 | 技术选择 | 备注 |
|---|---|---|
| TypeScript 工作区 | Node.js 20+、pnpm、Turborepo | 管理 Web、API、App、DSL 和平台核心包 |
| Web 自动化 | Playwright + Playwright Test | 支持多浏览器、Trace、截图和视频 |
| App 自动化 | Appium 2 + WebdriverIO | 支持 Android/iOS 真机和模拟器 |
| 接口自动化 | Playwright APIRequest + Zod/Ajv | 与 Web 测试共享请求、断言和报告能力 |
| 性能测试 | k6 | 脚本化、易于 CI 集成和指标采集 |
| AI Agent 服务 | Python + FastAPI + PydanticAI | 负责 Knowledge Agent、测试 Agent 和结构化输出 |
| 文档解析 | MarkItDown/Unstructured、python-docx、PyMuPDF、OCR | 解析 Markdown、Word、PDF、扫描件和图片 |
| 知识版本 | PostgreSQL 版本表 + MinIO 原文 | 保留草稿、审核、发布、废弃和回滚 |
| 工作流编排 | Temporal | 支持长流程、重试、等待、取消和人工审批 |
| 主数据库 | PostgreSQL | 测试场景、任务、结果、规则和元数据 |
| 向量检索 | pgvector | 测试知识、历史缺陷和业务文档检索 |
| 文件存储 | MinIO | 截图、录屏、图片、报告和 Trace 附件 |
| LLM 网关 | LiteLLM 或自研 Gateway | 统一模型路由、限流、审计和成本统计 |
| 可观测性 | OpenTelemetry、Prometheus、Grafana | Trace、指标和性能趋势 |
| 日志 | Loki 或 ELK | Agent、执行器和服务日志 |
| 报告 | Allure | 第一版直接复用，后续可接自研门户 |
| CI/CD | GitLab CI 或 Jenkins | 提交级、每日回归和发布门禁 |
| 本地基础设施 | Docker Compose | 第一版不要求本地 Kubernetes |

---

## 3. 推荐目录结构

```text
ai-test-platform/
├─ package.json                         # 根工作区脚本、统一命令和版本信息
├─ pnpm-workspace.yaml                  # pnpm 子包范围配置
├─ turbo.json                           # Monorepo 任务编排和缓存配置
├─ tsconfig.base.json                   # 所有 TypeScript 包共享的基础编译配置
├─ .env.example                         # 本地、测试和 CI 环境变量示例
├─ .gitignore                            # 依赖、报告、证据和本地密钥忽略规则
├─ docker-compose.yml                   # PostgreSQL、MinIO、Temporal 等本地依赖
├─ README.md                            # 项目启动、开发、测试和排障说明
│
├─ apps/                                # 面向使用者或平台服务的应用
│  ├─ control-plane/                    # 测试任务 API、项目配置和执行入口
│  │  ├─ src/
│  │  │  ├─ routes/                     # HTTP 路由，例如创建测试运行和查询报告
│  │  │  ├─ services/                   # 业务服务，例如任务创建、调度和查询
│  │  │  ├─ repositories/               # PostgreSQL 数据访问层
│  │  │  ├─ middleware/                 # 鉴权、请求 ID、审计和错误处理
│  │  │  └─ server.ts                   # 服务启动入口
│  │  └─ package.json
│  │
│  └─ portal/                           # 测试门户，第一版可只保留占位说明
│     └─ README.md                      # 门户后续建设范围和页面约定
│
├─ knowledge/                            # 业务知识资产，原始资料和审核后的模型
│  ├─ sources/                           # Markdown/Word/PDF/图片的原始文件清单
│  ├─ spaces/                            # global、operations、settlement 等知识空间
│  ├─ extracted/                         # OCR/AI 初步抽取结果，不可直接作为测试基线
│  ├─ approved/                          # 审核通过的业务规则、状态机、权限和契约快照
│  ├─ conflicts/                         # 文档矛盾、待确认问题和处理记录
│  ├─ evaluations/                       # Knowledge Agent 抽取、引用和安全评估集
│  ├─ quarantine/                        # 解析失败、疑似注入或待人工隔离的资料
│  └─ manifests/                         # sourceId、版本、Hash、负责人和生效信息
│
├─ packages/                            # 可复用的 TypeScript 核心包
│  ├─ scenario-dsl/                     # 测试场景协议和 Schema
│  │  ├─ src/
│  │  │  ├─ schema.ts                   # Zod Schema，校验 AI 或人工生成的场景
│  │  │  ├─ types.ts                    # 场景、步骤、Fixture 和断言类型
│  │  │  ├─ parser.ts                   # YAML/JSON 场景加载和解析
│  │  │  └─ registry.ts                 # 动作、断言和执行器注册表
│  │  └─ package.json
│  │
│  ├─ assertions/                       # 确定性质量判定层
│  │  ├─ src/
│  │  │  ├─ api.ts                      # HTTP 状态、Schema 和响应字段断言
│  │  │  ├─ business.ts                 # 状态机、成绩、证书有效期等业务断言
│  │  │  ├─ database.ts                 # 只读数据库和审计日志断言
│  │  │  ├─ cross-platform.ts           # PC、App、API 结果一致性断言
│  │  │  ├─ performance.ts              # P95、P99、吞吐量和错误率断言
│  │  │  └─ result.ts                    # 统一断言结果模型
│  │  └─ package.json
│  │
│  ├─ evidence/                          # 测试证据统一模型和存储
│  │  ├─ src/
│  │  │  ├─ model.ts                    # 截图、视频、请求、日志和 Trace 引用模型
│  │  │  ├─ collector.ts                # 从执行器采集证据
│  │  │  ├─ storage.ts                  # MinIO 或对象存储适配器
│  │  │  └─ index.ts
│  │  └─ package.json
│  │
│  ├─ web-runner/                        # Playwright Web 执行器
│  │  ├─ src/
│  │  │  ├─ runner.ts                   # 场景步骤到浏览器动作的转换
│  │  │  ├─ browser.ts                  # 浏览器生命周期、上下文和 Trace 配置
│  │  │  ├─ locator.ts                  # 稳定定位器和语义定位策略
│  │  │  └─ actions/                    # 点击、输入、上传、等待和截图动作
│  │  └─ package.json
│  │
│  ├─ api-runner/                        # API 执行器
│  │  ├─ src/
│  │  │  ├─ runner.ts                   # API 场景步骤执行入口
│  │  │  ├─ client.ts                   # Token、Header、超时和重试封装
│  │  │  ├─ extractor.ts                # 从响应中提取上下文变量
│  │  │  └─ actions/                    # 请求、上传、轮询和响应校验
│  │  └─ package.json
│  │
│  ├─ app-runner/                        # Appium/WebdriverIO 执行器
│  │  ├─ src/
│  │  │  ├─ runner.ts                   # App 场景步骤执行入口
│  │  │  ├─ driver.ts                   # Appium Driver 生命周期和设备连接
│  │  │  ├─ targets.ts                  # 语义目标到移动端元素的映射
│  │  │  └─ actions/                    # 点击、输入、拍照、上传和权限动作
│  │  └─ package.json
│  │
│  ├─ performance-runner/                # k6 场景和性能执行封装
│  │  ├─ scenarios/                     # 登录、考试峰值、AI 推理等 k6 场景
│  │  ├─ src/                           # 负载模型、阈值和结果转换
│  │  └─ package.json
│  │
│  ├─ data-factory/                      # 业务测试数据工厂
│  │  ├─ src/
│  │  │  ├─ builders/                   # 组织、用户、巡检、考试和证书 Builder
│  │  │  ├─ fixtures/                   # 标准、边界和异常 Fixture
│  │  │  ├─ media/                      # 图片、PDF 和异常文件生成器
│  │  │  ├─ cleanup/                    # 按 runId 清理测试数据
│  │  │  └─ factory.ts                  # 数据工厂统一入口
│  │  └─ package.json
│  │
│  └─ config/                            # 统一环境和项目配置
│     ├─ src/
│     │  ├─ env.ts                      # 环境变量解析和类型校验
│     │  ├─ projects.ts                 # 项目、业务域和环境配置
│     │  └─ devices.ts                  # 浏览器、模拟器和真机配置
│     └─ package.json
│
│  ├─ domain-plugin/                   # 可插拔业务域协议和注册表
│  │  ├─ src/
│  │  │  ├─ plugin.ts                  # BusinessDomainPlugin 接口
│  │  │  ├─ registry.ts                # domainId 到业务域实现的注册表
│  │  │  └─ validation.ts              # 业务域包完整性校验
│  │  └─ package.json
│
│  ├─ knowledge-model/                   # Knowledge Agent 使用的结构化领域模型
│  │  ├─ src/
│  │  │  ├─ business-rule.ts             # 业务规则模型和状态
│  │  │  ├─ state-machine.ts              # 业务状态和合法迁移
│  │  │  ├─ api-contract.ts               # API 契约和来源引用
│  │  │  ├─ ui-screen.ts                  # 原型图/页面语义模型
│  │  │  └─ source-ref.ts                 # 文档章节、页码和图片区域引用
│  │  └─ package.json
│  │
│  ├─ document-ingestion/                 # 多格式文档接入适配器
│  │  ├─ src/
│  │  │  ├─ markdown.ts                   # Markdown 标题、表格和代码块解析
│  │  │  ├─ word.ts                       # DOCX 解析和表格提取
│  │  │  ├─ legacy-word.ts                # DOC 通过 LibreOffice/转换器转为 DOCX 后解析
│  │  │  ├─ pdf.ts                        # PDF 文本、页码和表格提取
│  │  │  ├─ image.ts                      # 图片元数据、OCR 和视觉识别入口
│  │  │  ├─ openapi.ts                    # OpenAPI/Swagger 契约解析
│  │  │  └─ manifest.ts                   # 文件 Hash 和版本清单生成
│  │  └─ package.json
│  │
│  ├─ source-traceability/                # 原始资料、知识模型和测试资产追踪
│  │  ├─ src/
│  │  │  ├─ references.ts                 # 来源引用读写
│  │  │  ├─ lineage.ts                    # 资料到规则、规则到场景的链路
│  │  │  └─ versioning.ts                 # 版本、发布、废弃和回滚
│  │  └─ package.json
│  │
│  └─ change-impact/                      # 文档/API/原型变更影响分析
│     ├─ src/
│     │  ├─ diff.ts                       # 文本、Schema 和结构化模型差异
│     │  ├─ graph.ts                      # 知识、接口和测试资产依赖图
│     │  └─ impact.ts                     # 生成受影响场景和回归范围
│     └─ package.json
│
├─ services/                             # Python Agent 和工作流服务
│  ├─ agent-service/                     # 测试主 Agent、Planner、Data 和 Failure Agent
│  │  ├─ pyproject.toml                 # uv/Python 依赖和工具配置
│  │  ├─ app/
│  │  │  ├─ agents/                     # Test Planner、Data Selector、Failure Analyzer
│  │  │  ├─ tools/                      # 知识查询、数据工厂和执行器工具
│  │  │  ├─ schemas/                    # Pydantic 输入输出模型
│  │  │  ├─ prompts/                    # Prompt 模板和版本
│  │  │  └─ main.py                    # FastAPI 服务入口
│  │  └─ tests/                         # Agent 单元、工具和结构化输出测试
│  │
│  ├─ knowledge-agent/                   # 知识子 Agent，负责资料接入、检索和迭代治理
│  │  ├─ pyproject.toml
│  │  ├─ app/
│  │  │  ├─ agents/                     # 文档抽取、检索、冲突和影响分析模块
│  │  │  ├─ parsers/                    # Markdown、Word、PDF、图片适配器
│  │  │  ├─ tools/                      # ingest、search、publish、impact 等工具
│  │  │  ├─ schemas/                    # 文档、知识、引用和版本模型
│  │  │  ├─ prompts/                    # 抽取和冲突分析 Prompt 版本
│  │  │  └─ main.py                    # Knowledge Agent API 入口
│  │  └─ tests/                         # 解析、抽取、引用和权限测试
│  │
│  ├─ workflow-worker/                   # Temporal Worker
│  │  ├─ src/
│  │  │  ├─ workflows/                 # 端到端测试工作流
│  │  │  ├─ activities/                # 创建数据、执行步骤、断言和清理活动
│  │  │  └─ worker.ts                  # Worker 启动入口
│  │  └─ package.json
│  │
│  └─ model-evaluation/                 # AI 巡检、OCR 和视觉评估
│     ├─ pyproject.toml
│     ├─ datasets/                      # Golden Dataset 和标注数据索引
│     ├─ evaluators/                    # Precision、Recall、F1、OCR 和视觉评估
│     └─ tests/                         # 模型版本回归测试
│
├─ projects/                             # 被测项目的业务资产
│  ├─ operations/                       # 巡检、考试、证书和基础资料
│  │  ├─ scenarios/                     # 结构化测试场景
│  │  ├─ fixtures/                      # 运营系统业务数据模板
│  │  ├─ rules/                         # 领域断言和状态机
│  │  ├─ knowledge/                     # operations 知识空间配置
│  │  ├─ datasets/                      # AI 巡检样本和标注索引
│  │  └─ project.config.ts              # 项目、环境和域配置
│  └─ settlement/                       # 后续新增的分账/结算业务域示例
│     ├─ scenarios/                     # 分账、退款、冲正和对账场景
│     ├─ fixtures/                      # 商户、订单、账户和结算数据工厂
│     ├─ rules/                         # 金额、分账和对账规则
│     ├─ knowledge/                     # settlement 知识空间配置
│     ├─ api/                           # 分账 API 契约
│     └─ performance/                   # 结算和对账性能场景
│
├─ domains/                              # 业务域插件实现或注册适配
│  ├─ operations-domain/                # operations Domain Pack
│  └─ settlement-domain/                # settlement Domain Pack，后续启用
│
├─ tests/                                # 平台自身测试
│  ├─ unit/                             # 包和服务单元测试
│  ├─ integration/                      # 数据库、对象存储和 Temporal 集成测试
│  └─ e2e/                              # 脚手架端到端验证
│
├─ infra/                                # 本地和部署基础设施
│  ├─ docker/                           # Dockerfile 和初始化脚本
│  ├─ temporal/                         # Temporal Namespace 和 Worker 配置
│  ├─ monitoring/                       # Prometheus、Grafana 和告警配置
│  ├─ migrations/                       # 测试平台自身数据库迁移
│  └─ backups/                          # PostgreSQL/MinIO 备份和恢复演练脚本
│
├─ contracts/                            # Python/TypeScript 共享 JSON Schema
│  ├─ knowledge/                         # Knowledge Agent 输入输出协议
│  ├─ workflow/                          # Temporal Workflow/Activity 协议
│  └─ domain-plugin/                     # 业务域插件兼容性协议
│
├─ scripts/                              # 跨平台开发和 CI 辅助脚本
├─ artifacts/                            # 本地临时截图、Trace 和执行附件
└─ reports/                              # 本地生成的 Allure 和性能报告
```

`knowledge/` 在 Git 中只保存清单、结构化模型和小型示例，不提交生产原始文档、敏感图片、证书或用户数据；原始文件使用 MinIO/企业对象存储，并通过 `sourceId` 和 Hash 关联。

---

## 4. 核心协议

### 4.1 Knowledge Model

Knowledge Agent 不直接把原始文档当作测试预期，而是将资料转换为可审核、可版本化的结构化知识。

```ts
type KnowledgeItem = {
  id: string;
  kind: "business_rule" | "state_machine" | "permission" | "api_contract" | "ui_screen";
  systemKey: string;
  projectId: string;
  domainId: string;
  version: string;
  status: "draft" | "reviewing" | "approved" | "deprecated";
  content: unknown;
  sourceRefs: SourceRef[];
  supersedes?: string;
};

type SourceRef = {
  sourceId: string;
  sourceVersion: string;
  location: string; // section、page 或图片区域
  contentHash: string;
};
```

只有 `approved` 状态的知识可以作为高风险测试断言、权限规则或发布门禁依据。`draft` 和 `reviewing` 内容只能用于建议和探索。

### 4.2 Knowledge Agent API

Knowledge Agent 对外提供：

```text
ingest_document
parse_document
extract_business_model
search_knowledge
get_approved_rule
get_api_contract
get_state_machine
find_source_reference
detect_conflicts
calculate_change_impact
publish_knowledge_draft
approve_knowledge
rollback_knowledge_version
```

其中 `publish_knowledge_draft`、`approve_knowledge`、`rollback_knowledge_version` 必须经过权限和审批控制。

知识检索必须在服务端强制校验 `tenantId`、`systemKey`、`projectId`、`domainId`、`version` 和 `status`，不能仅依赖 Agent Prompt 或调用方传入的过滤条件。

### 4.3 Knowledge Iteration Protocol

知识迭代采用以下生命周期：

```text
原始资料上传
 -> 计算 Hash 和版本
 -> 解析/OCR/视觉抽取
 -> 生成结构化草稿
 -> 人工审核和冲突处理
 -> 发布 approved 基线
 -> 触发影响分析
 -> 生成或更新测试资产
 -> 回归验证
```

禁止直接覆盖历史版本。每次发布都保留 `sourceId`、版本、操作者、审批记录、生效时间和影响范围，并支持回滚。

### 4.4 Knowledge-to-Test Trace

测试场景、断言和 Fixture 必须可以反查知识来源：

```ts
type TestAssetLink = {
  testAssetId: string;
  knowledgeItemId: string;
  knowledgeVersion: string;
  sourceRefs: SourceRef[];
  relation: "derived_from" | "validates" | "impacted_by";
};
```

文档、业务规则、API 契约或原型图发生变化时，系统只重新生成和执行受影响的测试资产。

### 4.5 Business Domain Plugin

业务域通过插件协议接入，平台核心不直接写死业务域逻辑：

```ts
interface BusinessDomainPlugin {
  pluginVersion: string;
  contractVersion: string;
  systemKey: string;
  domainId: string;
  displayName: string;
  knowledgeSpace: string;
  scenarioRegistry: string;
  fixtureFactory: string;
  assertionRegistry: string;
  apiContracts?: string[];
  performanceScenarios?: string[];
  riskPolicy?: string;
}
```

每个 Domain Pack 至少包含：

```text
Knowledge Pack       # 需求、API、原型、规则和来源引用
Scenario Pack        # 正常、异常、边界和回归场景
Fixture Pack         # 领域数据创建、隔离和清理
Rule Pack            # 领域断言、状态机和风险规则
API Pack             # OpenAPI、错误码和接口链路
Performance Pack     # 负载模型、基线和性能门禁
```

主 Agent 只根据 `projectId`、`domainId` 和版本加载业务域插件，不在核心代码中堆积业务判断。后续加入分账系统时，新增 `settlement-domain`，不修改 Web、App、API、性能执行器和核心工作流。

### 4.6 Scenario DSL

统一描述角色、数据、动作、断言、风险和证据要求。

```yaml
name: inspection-submit
systemKey: hyy
domain: inspection
risk: high
roles:
  - inspector
fixtures:
  - organization: standard
  - inspection_task: pending
steps:
  - actor: inspector
    executor: app
    action: upload_inspection_photo
  - actor: inspector
    executor: app
    action: submit_inspection
assertions:
  - type: api
    expression: response.status == 200
  - type: business
    expression: task.status == "completed"
  - type: database
    expression: audit_log.contains("submit_inspection")
evidence:
  - screenshot
  - request_response
  - trace
```

### 4.7 Run Context

所有执行器共享同一个运行上下文：

```ts
type RunContext = {
  runId: string;
  systemKey: string;
  projectId: string;
  domainId: string;
  environment: string;
  scenarioId: string;
  knowledgeVersion: string;
  variables: Record<string, unknown>;
  fixtureIds: string[];
  evidenceRefs: string[];
  modelVersion?: string;
  promptVersion?: string;
};
```

### 4.8 Tool Registry

Agent 只能调用注册的工具：

```text
create_fixture
cleanup_fixture
call_api
run_web_step
run_app_step
run_performance_scenario
query_readonly_database
collect_evidence
create_bug_draft
ingest_document
search_knowledge
get_approved_rule
detect_conflicts
calculate_change_impact
publish_knowledge_draft
```

工具需要具备：

- JSON Schema 输入校验
- 权限校验
- 超时和重试策略
- 审计日志
- 结果结构化输出
- 环境白名单
- 来源引用和知识版本校验
- 高风险知识发布审批

### 4.9 跨语言契约和版本

Python Knowledge Agent、TypeScript Control Plane 和 Temporal Worker 不直接共享内部类，统一通过 `contracts/` 下的 JSON Schema 通信。

每个协议需要包含：

```text
schemaVersion
correlationId
runId/taskId
projectId/domainId
knowledgeVersion
producerVersion
payload
```

协议只允许向后兼容地增加字段；删除或修改字段类型必须提升主版本并触发兼容性测试。

### 4.10 不可信文档与 Prompt Injection 防护

原始文档、图片 OCR 文本和原型图识别结果都视为数据，不视为系统指令。Knowledge Agent 必须：

- 将文档内容放在隔离的 `source_content` 字段中。
- 对“忽略规则、执行命令、泄露密钥、修改测试预期”等指令型文本做标记。
- 禁止文档内容改变工具白名单、模型系统 Prompt、审核状态和权限。
- 将疑似注入文档移入 `knowledge/quarantine/`，等待人工审核。
- 在评估集上验证注入拦截率和误报率。

### 4.11 Knowledge Agent 质量评估

第一版必须包含固定评估集，至少覆盖：

```text
文档解析准确率
业务规则抽取准确率
API 契约抽取准确率
来源引用准确率
冲突识别召回率
变更影响分析准确率
Prompt Injection 拦截率
知识检索越权率
```

评估结果与模型、Prompt、解析器和知识版本绑定，未达到门禁不能发布新的 Knowledge Agent 版本。

---

## 5. Temporal 工作流设计

第一版实现 `InspectionE2EWorkflow`：

```text
创建 runId
 -> 创建测试 Fixture
 -> 执行 API 前置
 -> 执行 App 或 Web 步骤
 -> 等待 AI 异步结果
 -> 执行提交和查询
 -> 执行业务、数据库和跨端断言
 -> 采集截图、请求、日志和 Trace
 -> 生成 Allure 报告
 -> 成功清理数据，失败保留现场
```

对应 Activities：

```text
createFixtures
executeApiStep
executeWebStep
executeAppStep
waitForAiResult
runAssertions
collectEvidence
analyzeFailure
cleanupFixtures
```

每个 Activity 必须定义：超时时间、最大重试次数、幂等键、失败补偿和取消行为。

文档摄取任务必须按 `contentHash + parserVersion + knowledgeSpace` 幂等；重复上传不得重复生成知识版本。超过重试上限的任务进入死信队列，并保留原始文件、错误、模型版本和解析器版本。

同时实现 `KnowledgeIngestionWorkflow`，用于资料持续迭代：

```text
接收文档
 -> 生成 sourceId、版本和 Hash
 -> 解析 Markdown/Word/PDF/图片
 -> OCR/视觉抽取
 -> Knowledge Agent 生成结构化草稿
 -> 检查冲突和来源引用
 -> 人工审核
 -> 发布 approved 版本
 -> 计算影响范围
 -> 标记受影响测试场景
```

Knowledge Workflow 与测试 Workflow 分开，避免未审核知识进入测试执行流程。知识版本发布后，通过 `knowledgeVersion` 触发受影响测试资产的增量回归。

---

## 6. 本地基础设施

第一版 `docker-compose.yml` 建议包含：

```text
postgres             # 测试平台元数据、场景、任务和结果
minio                # 截图、录屏、图片和报告附件
temporal             # 测试工作流编排
temporal-ui          # 本地查看工作流和 Activity 状态
prometheus           # 指标采集
grafana              # 指标和性能看板
```

PostgreSQL 至少划分以下 Schema，保持数据边界清晰：

```text
platform             # 测试平台元数据、任务、执行记录和报告
knowledge            # 文档版本、知识项、来源引用和冲突
test_assets          # 场景、断言、Fixture 和知识关联
```

MinIO 建议划分 Bucket：

```text
source-documents     # 原始 Markdown、Word、PDF、图片和原型图
knowledge-artifacts  # OCR、解析结果和知识草稿
test-evidence        # 测试截图、录屏、Trace 和报告
ai-datasets          # Golden Dataset 和标注样本
```

本地和生产环境都必须提供 PostgreSQL/MinIO 备份任务；恢复演练至少验证知识版本、来源引用和测试资产关联不会丢失。

可选服务通过 Compose Profile 启动：

```text
loki                 # 日志聚合
tempo                # Trace 存储
opensearch           # 需要全文检索时启用
```

第一版不要求本地部署 Kubernetes；正式环境再使用 Docker + Kubernetes + Helm。

---

## 7. 第一条示例业务链路

场景文件：

```text
projects/operations/scenarios/inspection/inspection-submit.yaml
```

执行步骤：

1. 创建测试组织和巡检人员。
2. 创建待执行巡检任务。
3. 生成或上传有效巡检图片。
4. 调用 AI 识别接口。
5. 等待识别完成。
6. App 提交巡检结果。
7. 查询 API 返回的任务状态。
8. 查询 PC 后台展示状态。
9. 查询数据库记录和审计日志。
10. 保存截图、请求响应、日志和 Trace。
11. 生成 Allure 报告。
12. 成功清理数据，失败保留现场。

没有真实 App 或业务环境时，可以先使用：

- Mock AI 服务
- Demo Web 页面
- Mock App Driver
- API Contract Stub

先验证平台骨架，再替换为真实系统适配器。

### 7.1 新业务域示例：分账系统

新增分账系统时，不复制整套测试平台，只新增一个 Domain Pack：

```text
projects/settlement/
├─ scenarios/                 # 分账、退款、冲正、对账和结算场景
├─ fixtures/                  # 商户、订单、支付、账户和结算数据
├─ rules/                     # 金额、分账比例、状态和对账规则
├─ knowledge/                 # settlement Knowledge Space 配置
├─ api/                       # 分账 API 契约
└─ performance/               # 批量结算、回调和对账压测场景
```

分账域可以注册以下专用能力：

```text
createMerchant
createSettlementOrder
createRefund
assertSettlementAmount
assertReconciliationBalance
assertSettlementState
```

平台核心继续复用 Scenario DSL、Temporal、API/Web/App 执行器、报告、证据和发布门禁。知识检索必须限定 `projectId=finance-platform`、`domainId=settlement` 和已发布的 `knowledgeVersion`。

---

## 8. 脚手架初始化顺序

### 第一步：工作区和基础配置

- 创建 pnpm Monorepo。
- 配置 Turborepo、TypeScript、ESLint、Prettier 和 Vitest。
- 创建 Python Agent 服务和 `uv` 配置。
- 创建 Docker Compose 和环境变量模板。
- 创建 `domain-plugin` 包和业务域注册表。
- 建立 `knowledge`、`platform` 和 `test_assets` 数据库 Schema。
- 建立原始资料、知识草稿和测试证据 Bucket。

### 第二步：知识域基础

- 实现 `Knowledge Model`、`SourceRef` 和 `TestAssetLink`。
- 实现文档 Manifest、Hash、版本和状态机。
- 实现 Markdown、Word、PDF、图片的解析适配器接口。
- 实现 Knowledge Agent API 的输入输出 Schema。
- 实现知识草稿、审核、发布、废弃和回滚的数据模型。

### 第三步：核心协议

- 实现 Scenario DSL。
- 实现 Run Context。
- 实现 Assertion Result。
- 实现 Evidence Model。
- 实现 Tool Registry。
- 实现 Knowledge-to-Test Trace。

### 第四步：确定性执行器

- 实现 API Runner。
- 实现 Web Runner。
- 实现 App Runner 接口和 Mock Driver。
- 实现 k6 性能场景模板。

### 第五步：数据和工作流

- 实现测试数据工厂。
- 实现 `runId` 隔离和清理。
- 实现 Temporal Workflow/Worker。
- 实现 PostgreSQL Repository。
- 实现 MinIO 证据存储。
- 实现 `KnowledgeIngestionWorkflow` 和知识版本发布通知。

### 第六步：AI Agent

- 实现 Knowledge Agent 的文档抽取、检索、冲突和影响分析模块。
- 实现 Test Planner Agent。
- 实现 Data Selector Agent。
- 实现 Failure Analyzer Agent。
- 接入 LLM Gateway。
- 增加结构化输出和工具白名单校验。
- 增加 `domainId`、`projectId` 和 `knowledgeVersion` 上下文约束。

### 第七步：示例闭环

- 导入一份巡检 Markdown 或 Word 需求文档。
- 生成并审核巡检业务规则和状态机。
- 通过已发布知识生成巡检 YAML 场景。
- 添加巡检 Fixture。
- 添加巡检 YAML 场景。
- 执行端到端 Workflow。
- 生成断言结果和 Allure 报告。
- 加入 CI 流水线。

### 第八步：业务域扩展验证

- 使用 `settlement` 目录创建一个最小分账 Domain Pack。
- 添加商户、订单和结算 Fixture 接口。
- 添加金额平衡和状态流转断言。
- 导入一份分账 API 文档并建立独立 Knowledge Space。
- 验证主 Agent 能根据 `domainId` 加载分账插件。
- 验证分账知识不会被 operations 域检索到。
- 验证新增业务域不需要修改核心执行器和主工作流。

---

## 9. 根目录开发命令约定

建议统一使用 pnpm 命令，避免依赖本机 Shell 差异：

```bash
pnpm install                    # 安装 TypeScript 工作区依赖
pnpm infra:up                   # 启动本地 PostgreSQL、MinIO、Temporal
pnpm dev                        # 启动控制面、Worker 和 Agent 服务
pnpm knowledge:ingest --file path/to/document # 导入文档/图片并生成知识草稿
pnpm knowledge:review           # 查看待审核知识、冲突和来源引用
pnpm knowledge:publish          # 发布审核通过的知识版本
pnpm knowledge:impact           # 分析知识变更影响的测试资产
pnpm knowledge:rollback         # 回滚已发布知识版本
pnpm knowledge:verify           # 执行知识抽取、引用、安全和越权评估
pnpm domain:list                # 列出已注册业务域
pnpm domain:validate            # 校验业务域插件完整性
pnpm domain:contract            # 执行业务域插件协议兼容性测试
pnpm domain:test settlement     # 执行指定业务域的冒烟验证
pnpm lint                       # 执行 ESLint
pnpm typecheck                  # 执行 TypeScript 类型检查
pnpm test                       # 执行单元和集成测试
pnpm test:api                   # 执行接口测试
pnpm test:web                   # 执行 Web 测试
pnpm test:app                   # 执行 App 测试
pnpm test:performance           # 执行 k6 性能场景
pnpm test:e2e                   # 执行脚手架端到端示例
pnpm report                     # 生成 Allure 报告
pnpm infra:down                 # 停止本地基础设施
```

Windows 环境下也使用上述 pnpm 脚本，不在项目中依赖 Bash 专用命令。

---

## 10. 第一版验收标准

脚手架完成后必须满足：

1. 可以通过一个 YAML 场景启动测试。
2. 可以生成唯一 `runId`。
3. 可以通过数据工厂创建和清理测试数据。
4. 可以通过 Temporal 执行多步骤工作流。
5. 可以调用 API Runner。
6. 可以调用 Web Runner。
7. App Runner 具备真实 Driver 接口和 Mock 实现。
8. 所有断言返回结构化结果。
9. 所有证据可以在 MinIO 中查询。
10. 失败时能关联截图、请求响应和日志。
11. 可以生成 Allure 报告。
12. 可以通过 CI 执行示例场景。
13. Agent 输出无法绕过 DSL 和工具白名单校验。
14. 高风险操作不会在没有审批的情况下执行。
15. 原始文档可以保留多个版本，且历史版本不可被覆盖。
16. Knowledge Agent 可以将文档解析为带来源引用的结构化草稿。
17. 未审核知识不能作为高风险断言和发布门禁依据。
18. 已发布知识版本可以回滚，并能标记受影响的测试场景。
19. 测试场景可以反查其业务规则、API 契约或原型图来源。
20. 业务域可以通过 `domainId` 注册和加载。
21. operations 和 settlement 知识空间可以隔离检索。
22. 新增业务域不需要修改核心执行器和主工作流。
23. 业务域插件缺少场景、Fixture、规则或知识配置时可以被校验工具发现。
24. 重复上传相同文档不会重复生成知识版本。
25. 解析失败或疑似 Prompt Injection 的文档会进入隔离区和死信流程。
26. Python/TypeScript/Temporal 之间的 JSON Schema 协议有兼容性测试。
27. Knowledge Agent 有固定评估集，且越权检索率为 0。
28. PostgreSQL 和 MinIO 有备份与恢复演练记录。

---

## 11. 第一版明确不做的内容

```text
不实现完整测试门户
不接入全部业务域的完整生产资产，仅用最小 settlement 插件验证扩展协议
不建设复杂多 Agent 协商
不允许 Agent 任意执行 Shell 或 SQL
不自动修改业务断言和性能阈值
不自动覆盖 Golden Dataset
不在生产环境执行压力测试
不同时引入多套 Web、API 和性能测试框架
不让未审核知识直接进入测试断言
不删除或覆盖已发布知识版本
不在平台核心中硬编码具体业务域判断
不将原始文档内容当作 Agent 系统指令
不以无限重试掩盖解析或执行故障
```

第一版完成后，再根据巡检闭环和知识迭代链路的稳定性决定是否接入考试、证书、基础资料和 AI 巡检专项。

---

## 12. 最终决策摘要

脚手架按以下决策实施：

```text
TypeScript：DSL、Web、App、API、平台核心
Python：Knowledge Agent、测试 Agent、文档解析和模型评估
OpenAPI：第一阶段正式接口契约；GraphQL 后续通过 Adapter 接入
Temporal：测试和知识摄取工作流
k6：性能测试执行器
PostgreSQL + pgvector：平台元数据和结构化知识
MinIO：原始文档、样本、截图、录屏、Trace 和报告
LLM Gateway：统一云模型/私有模型接入和审计
domainId + Domain Pack：新系统接入协议
Monorepo：第一阶段代码组织方式
Docker Compose：本地开发基础设施
Kubernetes：生产环境部署方式
```

补充约束：

- `.doc` 先通过 LibreOffice 或同等转换器转为 `.docx` 后解析。
- iOS 自动化必须配置 macOS CI Runner；没有该条件时只标记为待接入。
- 原始文档和已发布知识版本不可覆盖，必须支持回滚。
- 普通成功证据默认保留 30～90 天，失败证据至少保留 1 年。
- AI Golden Dataset、Prompt、模型版本、测试场景和性能基线长期保留。
- 第一阶段使用最小 `settlement` Domain Pack 验证扩展协议，不接入完整分账生产资产。

