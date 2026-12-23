# 邏輯資料模型｜PostgreSQL / Prisma 設計稿
未建立 schema 或 migration。所有表均有 id UUID PK、createdAt、updatedAt（timestamptz，UTC），不可變表兩時間初始相等。下表同名 Id 欄為外鍵，? 可空，U 表唯一索引，I 表查詢索引；其餘外鍵補一般索引。專案子項帶 projectId，父表設 U(projectId,id)，以複合外鍵防跨專案引用。對帳與事件資料只追加。

|實體|主要欄位與關聯|索引與不變量|
|---|---|---|
|User|issuer, subject, email, preferences JSON, disabledAt?|U(issuer,subject)，email 不當作身分|
|Session|userId, tokenHash, expiresAt, revokedAt?|U(tokenHash), I(expiresAt)，不存原 token|
|Project|ownerId→User, name, status, revision, deletedAt?|I(ownerId,status,updatedAt)，revision 正整數|
|ProjectMember|projectId, userId, role editor/viewer|U(projectId,userId), I(userId,role)，owner 不重複加入|
|Requirement|projectId, number, description, audience, productType, stack[], complexity, extra, authorId→User|U(projectId,number)，最新版為最大 number|
|Document|projectId, kind, headNumber|U(projectId,kind)，headNumber 與版本同交易更新|
|DocumentVersion|projectId, documentId, number, markdown, structured JSON?, source, authorId?, executionId?, restoredFromId?→同文件版本|U(documentId,number)，人工需作者，生成需執行來源|
|AgentRun|projectId, requirementId, requesterId, parentRunId?, status, gate?, revision, provider, model, config JSON, inputManifest, outputManifest?, reservedTokens, startedAt, endedAt?|I(projectId,createdAt)，每專案最多一筆未結束 run，部分唯一索引|
|AgentExecution|projectId, runId, agent, attempt, state, templateVersion, inputRefs, outputRefs, leaseUntil?, leaseToken?, startedAt?, endedAt?, errorCode?, summary?|U(runId,agent,attempt), I(state,leaseUntil)|
|Approval|projectId, runId, gate, reviewerId→User, decision, reason?, manifest JSON|U(runId,gate)，精確記錄版本與任務快照|
|Task|projectId, title, body, status, position, priority, hours, labels[], revision, executionId?, sourceKey?, archivedAt?|I(projectId,status,position), U(executionId,sourceKey)|
|TaskDependency|projectId, taskId→Task, dependsOnId→Task|U(taskId,dependsOnId), I(dependsOnId)，禁止自指、迴圈|
|AIUsage|projectId, executionId, userId, provider, model, inputTokens?, outputTokens?, costUsd? decimal, priceVersion?, settlement|U(executionId), I(userId,createdAt)，一次嘗試最多一次模型請求|
|ActivityLog|projectId, actorId?, runId?, seq bigint, event, safePayload JSON|U(runId,seq), I(projectId,createdAt)，run 事件序號交易內遞增|
|RequestKey|projectId?, userId, route, key, bodyHash, resultRef, expiresAt|U(userId,route,key), I(expiresAt)，route 含實際資源 ID|
|Budget|userId, period, usedTokens, reservedTokens, runCount|U(userId,period)，非負，鎖列後預留與結算|

```mermaid
erDiagram
  User ||--o{ Project : owns
  User ||--o{ ProjectMember : joins
  Project ||--o{ ProjectMember : grants
  Project ||--|{ Requirement : revises
  Requirement ||--o{ AgentRun : starts
  AgentRun ||--o{ Approval : records
  AgentRun ||--o{ AgentExecution : attempts
  AgentExecution ||--o| AIUsage : meters
  Project ||--o{ Document : contains
  Document ||--|{ DocumentVersion : versions
  AgentExecution o|--o{ DocumentVersion : generates
  Project ||--o{ Task : plans
  Task ||--o{ TaskDependency : requires
  Task ||--o{ TaskDependency : prerequisite
  Project ||--o{ ActivityLog : audits
```

## 權限與生命週期
- owner 管理成員、刪除、兩次審批及所有編輯。editor 編修、啟動及取消、重試、匯出；viewer 僅讀含 SSE。複製須 editor 以上且新 owner 為自己。個人偏好與總帳只限本人。被撤權即停止訂閱並阻擋該成員未完成工作的新呼叫。
- 鎖專案後寫入任務依賴，遍歷前置鏈拒絕環。變更需求追加版本。審批鎖 run 與版本頭，保存包含完整任務內容的 manifest。人工改動生成內容時 structured 需重驗或清空，禁止繼續使用舊解析結果。
- 專案刪除先軟刪、停發事件、取消工作並禁止遲到寫入。到期且完成用量結算後，先依保留政策去識別化彙總用量，再清依賴、版本、審批、事件、任務、用量、執行、run、文件、需求、成員及專案。未定期限前不自動硬刪。文件版本不可單刪，任務封存須先解除引用。帳號停用撤回 session，擁有專案須先移轉或刪除，保留記錄時匿名化作者。備份到期與個資處理列上線檢核。
