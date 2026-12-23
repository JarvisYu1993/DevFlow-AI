# 開發紀錄｜DevFlow AI
## 2026-12-23 · Phase 0 · 文件驗收
1. 完成範圍涵蓋產品故事、架構、資料所有權、REST 與事件契約、六角色協作與交付計畫。狀態為文件待確認。
2. 新增根目錄 AGENTS.md、CLAUDE.md；docs 下 [PRD](PRD.md)、[ARCHITECTURE](ARCHITECTURE.md)、[DATA_MODEL](DATA_MODEL.md)、[API_CONTRACT](API_CONTRACT.md)、[AI_WORKFLOW](AI_WORKFLOW.md)、[TASKS](TASKS.md)、[TESTING](TESTING.md)、[TECHNICAL_DECISIONS](TECHNICAL_DECISIONS.md) 及本紀錄；prompts 下 architect、frontend、backend、qa、reviewer 五份 Markdown。原始工作目錄僅空 outputs 與 work。
3. 以共用契約隔離模擬與正式資料，透過不可變版本及人工核准鎖定交付內容。工作程序與 HTTP 分離以支援中斷復原。
4. 盤點執行 pwd、ls -la、git status --short --branch、git rev-parse --show-toplevel、git log -1 --oneline、git status --short -- .、git remote。文件以 Python 標準庫檢查。
5. Git 根為使用者家目錄，無提交，git log 因此退出失敗，無專案獨立 repo。未初始化或修改 Git 設定。文件檢查結果見下方。
6. 手動驗收從 P04 RoomBook 到 P05 兩次核准，對照契約與資料表。再模擬 BE 失敗、FE 成功，確認 QA 等待、僅重試 BE。最後對照 P08 檢查舊核准不得含新版本。
7. 未安裝依賴，無應用程式、資料庫、真實模型、部署或可執行 pnpm scripts。未跑 lint、typecheck、Vitest、E2E、build 或 verify。
8. 登入商、模型額度、保留政策、部署地區與版本相容性待確認。Mermaid 未渲染，資料模型未做 migration 測試。
9. 確認後從 P1-01 開始，先釐清 Git 邊界與套件相容性，再初始化。
10. 建議提交訊息為 docs(devflow): define product requirements, architecture and agent workflow
11. 面試可展示從 AC-1 追溯到測試、以版本快照避免過期核准、以分支依賴減少重跑的設計。尚無實作或效益數字。

### 文件驗證結果
執行 python3 work/check_phase0.py（一次性檢查，未納入專案）。16 份 UTF-8 文件、48 個相對連結、11 張表格欄數、3 段 JSON 解析通過。已檢查程式區塊成對與 10 個頁面編號、12 個必要實體、6 個角色、7 種狀態、8 個階段、7 個指令名稱出現。上述結果僅涵蓋文件結構與指定詞項。

## 2026-12-23 · Phase 1 · P1-01 至 P1-03
1. 完成 Nuxt 基礎架構、互動首頁、儀表板、偏好設定、雙語、主題、快捷鍵、Mock API 與驗證流程。等待瀏覽器驗收。
2. 新增 app、server、shared/contracts、tests、根設定、package.json、pnpm-lock.yaml。同步 AGENTS、CLAUDE、API_CONTRACT、TASKS、TECHNICAL_DECISIONS、TESTING 及日誌。完整清單在交付包的 Phase1.sha256。
3. Pinia 跨頁保存偏好，集中 client 驗回應，Nitro 驗證輸入與輸出。fixture 為獨立範例，不呼叫 AI。版本與依賴決策見 ADR 09–11。
4. npm view 因 ENOTFOUND 失敗，改查已快取套件 metadata。執行 pnpm install --offline --strict-peer-dependencies、pnpm install --offline --frozen-lockfile --strict-peer-dependencies、pnpm verify、NITRO_PRESET=node pnpm build、node tests/integration/smoke.mjs、PW_CHANNEL=chrome pnpm test:e2e。
5. ESLint、Nuxt typecheck、Vitest 3 檔 14 項及 production build 通過。Nitro 行程內驗證三頁 SSR、儀表板五種情境、偏好隔離與拒絕錯誤輸入通過。E2E 啟動伺服器失敗，獨立檢查綁定 127.0.0.1 取得 EPERM，三個瀏覽器案例未跑。同步工具以臨時儲存庫測試衝突停止、首次複製、重複執行、README 保留及 SHA 核對。
6. 手動驗收見 TESTING.md 的 Mac 步驟。
7. 未直接寫入桌面、未 commit 或 push。專案 CRUD、看板、工作區、正式 AI、資料庫、登入與部署仍屬後續階段。
8. 環境無法連 npm registry，無真實瀏覽器視覺驗證。建置出現 CSS devSourcemap、VueUse 路徑棄用警告，安裝時 glob 間接相依亦有棄用提示。本期禁止當成公開服務。
9. 使用者驗收後進入 Phase 2，先建立三組需求範例與專案 CRUD。
10. 建議 feat(foundation): build Nuxt workspace with validated mock endpoints
11. 面試可展示共用 Zod 契約、SSR 偏好隔離、Vue 元件互動與不開 TCP 連接埠的 Nitro 測試。
