# 階段任務與交付門檻
Phase 0 已確認。Phase 1 已實作，瀏覽器驗收與桌面同步待完成。以下 owner 為角色，實際領取時另記執行人、branch、base SHA、鎖定檔案及狀態。後一階段依賴前一階段驗收。各階段遵循 [測試矩陣](TESTING.md) 與 [交接](../AGENTS.md)。

|ID|owner / 工作項|驗收依據|
|---|---|---|
|P0-01|協調者盤點與 PRD，Architect 定義系統、模型、API 和流程|P01–P10、模型、兩關、六角色可追溯|
|P0-02|協調者定義分工、提示、驗證計畫與決策|文件檢查及階段報告，無程式初始化|
|P1-01|協調者確認獨立 Git 邊界，核對 Node、pnpm、Nuxt 4、Vue、各模組和測試工具官方相容性、peer dependencies 並記錄版本後初始化|可重裝 lockfile、strict、ESLint、Prettier、Vitest、Playwright、verify 與空值 .env.example|
|P1-02|Architect 定義 shared Zod，Backend 建 Nitro memory fixtures 與錯誤情境|Mock 與契約一致，無金鑰可用，不對外開放|
|P1-03|Frontend 建版型、主題、語系、快捷鍵、API client、P01、P02、P10 模擬畫面|QA 檢查載入、空、錯誤與重試，未開放功能有說明|
|P2-01|兩端依 P1-02 平行實作 P03、P04|三範例、搜尋、分頁、複製與刪除可驗|
|P2-02|兩端完成 P05、P07，P09 先展示模擬狀態|三欄與行動版、依賴循環、拖放失敗回復|
|P3-01|Backend 建 Prisma migration、索引、交易、持久化 repository|空庫及升級測試、重啟保留資料|
|P3-02|Backend 接登入、成員、權限、限流、審計，Frontend 接 session|跨專案、CSRF、撤權、樂觀鎖與重複提交測試|
|P4-01|Backend 建 adapter、模板、六角色、額度及 worker|先跑 mock，再以核准環境驗 Anthropic，無憑證分列未驗|
|P4-02|兩端接 P05、P09、P10、SSE 與核准|斷線、平行失敗、取消、用量、過期核准可重現|
|P5-01|兩端完成 P06、P08、文件修訂、Mermaid、程式預覽|惡意內容無法執行，版本還原可追溯|
|P5-02|Backend 依 manifest 匯出，Frontend 接下載|同快照內容一致、未授權不可下載|
|P6-01|協調者建立 Claude Code CLI 與 Codex 任務分派、dry run、差異清單|演練一次契約衝突與交接，越界中止、人工審查|
|P7-01|QA 完整回歸，協調者建 Docker、Compose、GitHub Actions|乾淨環境 verify、E2E、建映像、遷移及還原演練|
|P7-02|協調者配置部署環境、監控、告警與回滾|測試站煙測、成本與資料政策確認、核准發布後記錄實測結果|

每期報告記錄完成、檔案、原因、指令、實測、手動驗收、未完成、風險、下期、建議提交與面試亮點。不得將規劃標為已上線。

## 後續整合目標
使用者指定後續成果整合至 /Users/rick/Desktop/DevFlow-AI。P0-03 由協調者記錄目標，僅修改 docs/TASKS.md。首次盤點該獨立儲存庫的 HEAD 為 7e37e392a5d3618681e60b9dfdc1b91f63de9cd8，工作樹乾淨。尚未同步。首次整合時納入 Phase 0 文件，先重查權限、HEAD、工作樹與同名檔差異，保留既有 README.md 和 Git 歷史。每階段核對同步結果，未授權不提交或推送。

P1-01～03 由 Codex 依序負責，base 7e37e39，feat/P1-01-foundation，依上表前置與 AGENTS 角色範圍寫入，已通過 verify，實際瀏覽器操作與桌面同步待驗。

### Phase 1 交接
P1-01 嚴格相依與鎖檔重裝通過。P1-02 三個本機端點及契約測試通過。P1-03 首頁、儀表板、偏好設定與元件測試完成。Playwright 因本機連接埠限制尚未驗證，請參照 TESTING。無契約衝突。原桌面 main 未改動，交付包附增量同步工具。下一位 QA 確認桌面版與 375px 版，使用者確認才解鎖 P2-01。未提交前欲回滾僅處理本次新增且內容仍符合 Phase1.sha256 的檔案，保留其他變更。
