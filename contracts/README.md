# Cross-service contracts

Python Knowledge Agent、TypeScript Control Plane 和 Temporal Worker 使用这里的 JSON Schema 通信。

变更规则：

- 允许向后兼容地增加字段。
- 删除字段或修改字段类型必须升级主版本。
- 每次变更必须增加契约测试。
- 消息必须携带 `schemaVersion`、`correlationId`、`systemKey`、`projectId`、`domainId` 和 `knowledgeVersion`。
- `systemKey` 使用系统前缀，例如慧运营为 `hyy`，分享系统为 `fz`。
