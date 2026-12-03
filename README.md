# AI-Native Test Platform

AI-Native 运营系统测试平台脚手架，采用 TypeScript Monorepo、Python Agent 服务和 Temporal 工作流。

## 本地启动

```bash
pnpm install
Copy-Item .env.example .env
pnpm infra:up
pnpm dev
# In another terminal, if uv is installed:
uv run --project services/knowledge-agent uvicorn app.main:app --reload --port 4200
```

Windows 开发环境使用 PowerShell 或 `pnpm` 脚本，不依赖 Bash 专用命令。
如果 PowerShell 的执行策略拦截 `pnpm.ps1`，使用等价的 `pnpm.cmd` 命令，例如 `pnpm.cmd run typecheck`。

## 当前脚手架范围

- Scenario DSL、Run Context、Evidence Model
- Web/API/App/Performance 执行器接口
- Knowledge Agent 文档摄取和结构化草稿接口（Python 服务需单独启动）
- Domain Pack 注册和校验
- Temporal Workflow 骨架
- operations 和 settlement 最小业务域
- PostgreSQL、MinIO、Temporal 本地依赖

当前使用适配器和内存实现验证协议，真实业务 API、App、模型和文档存储通过环境变量接入。

知识资产按系统前缀隔离：慧运营使用 `hyy`，分享系统使用 `fz`。知识文件必须通过 `--system` 指定归属，例如：

```bash
pnpm knowledge:ingest --system hyy --file path/to/hyy_rules.md
```

慧运营环境地址配置在根目录 `.env`（模板见 `.env.example`）：

```text
TEST_ENV_NAME=test
TEST_BASE_URL=https://hyy-caterapi-testing.weizhilian.com/
HYY_CATER_API_TEST_BASE_URL=https://hyy-caterapi-testing.weizhilian.com/
HYY_CATER_API_PRE_BASE_URL=https://caterapi-pre.aizl.com/
HYY_CATER_API_PROD_BASE_URL=https://caterapi.aizl.com/
```

通过 `knowledge:catalog` 生成接口目录时会自动加载根目录 `.env`，默认根据 `TEST_ENV_NAME` 选择环境，也可以显式指定：

```bash
pnpm knowledge:catalog -- --env test
pnpm knowledge:catalog -- --env pre
pnpm knowledge:catalog -- --env prod
```

## 主要命令

```bash
pnpm typecheck
pnpm test
pnpm knowledge:ingest --file path/to/document
pnpm knowledge:ingest --system hyy --file path/to/document
pnpm knowledge:verify
pnpm domain:list
pnpm domain:validate
pnpm domain:contract
```

## Verification gates

```bash
pnpm build              # emits TypeScript artifacts into package dist/ directories
pnpm lint               # checks tracked TypeScript source formatting
pnpm test               # TypeScript workspace tests plus Python service tests
pnpm test:e2e            # deterministic fake-service integration test
pnpm domain:validate     # validates domain manifests and referenced assets
pnpm domain:contract     # validates API/performance contract references
```

The operations inspection script under `projects/operations` is explicitly a scaffold check. It uses stub executors and is reported as `mode: scaffold`; `pnpm test:e2e` runs the fake-service integration path instead.
