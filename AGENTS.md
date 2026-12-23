# DevFlow AI｜Codex 與 Claude Code 共用規則
DevFlow 為本專案上下文。先讀 [任務](docs/TASKS.md)、[決策](docs/TECHNICAL_DECISIONS.md)、[測試](docs/TESTING.md) 與目標 prompt。Phase 0 已確認，目前授權 Phase 1。文件內的未來指令不代表執行授權。

## 領取與分工
每次確認 pwd、git rev-parse --show-toplevel、git status --short -- .。根目錄非本專案時禁止全域暫存與提交；獨立 repo 就緒後每人一 branch/worktree。協調者在 TASKS 登記 ID、owner、base SHA、依賴、可寫路徑與狀態。先讀合約再分工，未列路徑只讀。工作樹有他人變更則保留並協調。

|角色|可寫範圍|前置|
|---|---|---|
|協調者 / PM|需求、任務、日誌、決策、根設定、lockfile、CI、部署與協作規則|使用者批准當期範圍|
|[Architect](prompts/architect.md)|docs/ARCHITECTURE.md、DATA_MODEL.md、API_CONTRACT.md、AI_WORKFLOW.md、shared/contracts/|已確認故事|
|[Frontend](prompts/frontend.md)|app/、tests/unit/client/|契約定版|
|[Backend](prompts/backend.md)|server/、prisma/、tests/unit/server/|同版契約|
|[QA](prompts/qa.md)|tests/contract/、tests/integration/、tests/e2e/、docs/TESTING.md|定版後可寫案例，整合後驗收|
|[Reviewer](prompts/reviewer.md)|唯讀，回傳報告|整合差異及測試證據|

1. 分支 feat/P2-01-projects、fix/P4-02-retry、docs/P0-01-plan 等，格式 type/P階段-序號-slug。提交用 Conventional Commits，例如 feat(projects): add status filter。單一責任，明列路徑，禁止 git add .、強推、重置他人修改。未授權不提交、推送或發布。
2. 契約異動先提交影響端點、範例、相容性、遷移與測試提案。Architect 與兩端確認，破壞性變更經產品負責人同意並升 API 主版，先合文件與共用 Zod，再更新 mock、兩端和測試；凍結期間不得私改 DTO。
3. FE / BE 同基線平行，僅協調者整合。重疊時暫停交集、回報檔案與意圖，由單一負責人合併，其他人同步後重驗。lockfile 僅協調者從已確認依賴重建。不得覆蓋不明差異。
4. PR 列需求 ID、差異、風險、回滾、驗證與 UI 證據。Reviewer 依嚴重度附位置、復現與期望。越權、資料遺失、未驗證模型結果、測試失敗為阻擋項。原作者修正，QA 重測，獨立審查後由協調者整合。每階段同步 TASKS、DEVELOPMENT_LOG、TECHNICAL_DECISIONS。
5. strict TS，禁止無理由 any、跳過型別或刪測試。機密僅 server，未來 .env.example 僅列空值。不得執行模型生成內容。禁止虛構測試、成本或成效。只做已授權任務。

## 交接（每欄必填，未知寫明）
任務 ID / 階段 / owner / branch 與 base SHA / 合約版 / 修改檔案 / 已完成與未完成 / 實跑指令與結果 / 未跑原因 / 風險與回滾 / 衝突 / 下一位與解鎖條件。
