# REST v1｜設計契約
基底 /api/v1，JSON UTF-8，UUID、UTC ISO 8601，列舉小寫。以 P 代表 /projects/{projectId}、R 代表 P/runs/{runId}、D 代表 P/documents/{documentId}。所有路徑參數與 body、query、回應、SSE 均經共用 Zod strict 驗證，拒絕未知欄位。除登入與回調外需 session，寫入帶 X-CSRF-Token。權限由高至低 O owner、E editor、V viewer，U 本人。

## 傳輸規則
- 成功 {data,meta:{requestId,page?,pageSize?,total?}}，單筆更新 200，新資源 201，非同步 202，刪除 204 無本文。清單 data 為陣列，page 預設 1，pageSize 預設 20、上限 100，最近更新優先再按 id，歷史按版本倒序，任務按欄位與位置。
- Project、Task、Run、Document 回應含 revision，單筆 ETag 為引號包住的十進位版號。PATCH、專案與任務 DELETE、文件新版本與還原、run 指令需 If-Match 對應目標。缺少 428，過期 412，重新讀取並保留本地草稿。成員變更與建立 run 比對專案版號。POST 建立專案、複製、啟動、重試、再生成、審批必帶 Idempotency-Key UUID，依人與路徑保存 24 小時，驗權後同鍵同內容優先回原結果，不同內容 409。
- 400 格式、401 未登入、403 權限不足、404 不存在或他專案、409 狀態衝突或循環、413 過大、422 欄位、429 頻率或額度（Retry-After）、503 暫時不可用。初擬每人及 IP 每分鐘 120 次讀、30 次寫、每人 3 條 SSE，AI 額外限額見 [流程](AI_WORKFLOW.md)。JSON 最大 512 KiB。錯誤不暴露堆疊。

## 資料字典
字串 trim 後非空，? 可省略。所有資源含 id、createdAt、updatedAt。下列為 payload，伺服器欄位不得由輸入指定。
- Brief = description 1–8000 字、audience 1–200、productType web/mobile/api/internal/other、stack 最多 20 個 1–60 字、complexity low/medium/high、extra? 1–4000。Create = name 1–100 + requirement:Brief。Project = Create + ownerId、role、status draft/active/completed/archived、revision、requirementId。新建 draft，啟動 active，最終核准 completed，封存前須結束 run。
- TaskInput = title 1–160、body? ≤8000、status backlog/todo/in_progress/in_review/done、priority low/medium/high/urgent、hours 0–1000（0.5 遞增）、labels 每項 ≤30 最多 12、dependsOnIds 去重 UUID[] 最多 100。Task = TaskInput + revision、position 整數、executionId?。移動以 beforeId? 指定同欄插入點，省略置尾；未完成前置不得進入 in_progress/in_review/done。
- Doc = kind（見流程輸出代碼）、revision = headNumber、source human/mock/anthropic。Version = number、markdown 1–100000 字、source、executionId?、authorId?、structured?（依 kind）。Manifest = requirementId、versions（kind→versionId）、taskRevisions（taskId→revision），伺服器另凍結任務快照。
- Run = projectId、status、gate pm/final/null、revision、provider、model、manifest、lastSeq 字串、executions:Execution[]。Execution = agent、attempt、state、startedAt?、endedAt?、inputSummary、outputSummary?、errorCode?、usage?。Usage = inputTokens、outputTokens（非負整數或 null）、costUsd（十進位字串或 null）、settlement pending/known/unknown/mock。Activity = event、runId?、summary、createdAt。Prefs = provider mock/anthropic、model（伺服器清單）、theme dark/light、locale zh-TW/en、detail brief/standard/detailed。

## 端點
|方法與路徑|權限|輸入 → data|
|---|---|---|
|GET /auth/login、GET /auth/callback|公開|站內 returnTo? → 302；code + state → session 並 302|
|GET /me、POST /auth/logout|U|→ 使用者 id、email、csrfToken；登出 → 204|
|GET /dashboard|U|→ totalProjects, activeProjects, generatedDocuments, completedTasks, usage, recentProjects:Project[], activities:Activity[]（各 5 筆）|
|GET /settings、PATCH /settings|U|→ Prefs 與 availableModels；部分 Prefs → 更新後 Prefs|
|GET /usage|U|month? YYYY-MM（UTC）→ 分模型 Usage[]、預留量與上限|
|GET /projects、POST /projects|U|q? ≤100、status?、分頁 → Project[]；Create → Project|
|GET P、PATCH P、DELETE P|V/E/O|→ Project；部分 Create 或封存/解除封存 → Project；軟刪 → 204|
|POST P/duplicate|E|name → Project，僅複製最新需求|
|GET P/members、PUT 或 DELETE P/members/{userId}|O|→ 成員 userId/role 清單；role editor/viewer → 成員；撤銷 → 204|
|GET P/tasks、POST P/tasks|V/E|status?、分頁 → Task[]；TaskInput → Task|
|GET P/tasks/{id}、PATCH 或 DELETE 同路徑|V/E/E|→ Task；部分 TaskInput + beforeId? → Task；封存 → 204|
|GET P/documents、GET D|V|→ Doc[]；→ Doc 與目前 Version|
|GET D/versions、GET D/versions/{id}|V|分頁 → Version[]；→ Version|
|POST D/versions、POST D/restore|E|markdown + structured? 或 versionId → 新 Version|
|GET P/runs、POST P/runs|V/E|分頁 → Run[]；requirementId → 202 Run，套用本人偏好|
|GET R、GET R/events|V|→ Run；Last-Event-ID? 或 after? → SSE|
|POST R/decisions|O|gate、decision approve/reject、manifest、reason?（退回必填 ≤2000）→ Run|
|POST R/retry、POST R/cancel|E|executionId → 202 Run；空物件 → Run|
|POST R/regenerate|E|agent、feedback? ≤2000 → 202 新 Run，見失效規則|
|GET R/export|E|format zip/markdown → 凍結成品，未核准 409|
|GET D/versions/{id}/download|E|→ UTF-8 Markdown 或程式純文字附件，未核准加 draft 標示|

### 範例（節錄請求與完整錯誤）
POST /api/v1/projects
```json
{"name":"RoomBook","requirement":{"description":"同一間會議室不可重疊預約","audience":"公司員工","productType":"web","stack":["Nuxt","PostgreSQL"],"complexity":"medium"}}
```
核准時文件已有新版，回 409
```json
{"error":{"code":"MANIFEST_CHANGED","message":"請重新檢閱最新版本","fields":{},"retryable":false},"meta":{"requestId":"req-42"}}
```

### SSE
同源 Cookie，text/event-stream，禁止快取。先取 Run，再從 lastSeq 後訂閱。十進位 id 每 run 單調遞增，Last-Event-ID 優先。事件 run.updated、execution.updated、document.created、usage.updated、run.closed 觸發重讀快照；同序忽略，跳號重讀。每 15 秒註解心跳並重新驗權。游標過期送 reset 要求重讀，撤權或終態關閉，客戶端主動 close。斷線指數退避加抖動，上限 30 秒。不傳原始模型串流。
```text
id: 12
event: execution.updated
data: {"runId":"64d0d91a-418e-4f81-b56c-15aeeae31d89","agent":"pm","state":"waiting_approval","revision":8}

```

## Phase 1 本機契約補充
僅供本機示範的三個路由採同源請求，暫無正式身分或使用者資料。GET /dashboard 可選 scenario=normal|empty|slow|error，失敗回 503。GET /settings 回傳扁平 Prefs 加 availableModels，PATCH /settings 僅收非空部分 Prefs，以自訂 X-DevFlow-Mock: 1 及 JSON 限制跨站表單，回傳 Prefs。瀏覽器 Cookie 僅保存無機密展示偏好。Mock 模型僅 fixture-v1，usage 為零，所有摘要皆為示例。Phase 3 正式環境啟用前須移除模擬入口並實作 session 與 CSRF。
