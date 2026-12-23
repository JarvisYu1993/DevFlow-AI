# 技術決策紀錄
2026-12-23｜Phase 0。指定技術為需求基線，以下實作取捨為提案，尚未驗證。變更時新增取代紀錄並保留歷史。

|ADR|決策與原因|代價與重評條件|
|---|---|---|
|01|Nuxt 4 模組化單體與獨立 worker，共用型別並讓長任務跨請求存活|兩程序需監控，流量或隔離需求提高才拆服務|
|02|共用 Zod 契約與 repository，分開切換資料與 AI 模式|記憶體重啟丟失，雙實作需同一契約測試|
|03|PostgreSQL 交易、租約與事件日誌支援平行匯合和 SSE 補接|需清理事件與測鎖競爭，積壓再評估專用佇列|
|04|不可變版本、If-Match 與兩次人工審批，確保可追溯|增加儲存與衝突處理，首版不做即時共同編輯|
|05|OIDC、伺服器 session、owner/editor/viewer 最小權限|登入商與移轉、保存規則須在正式開放前決定|
|06|AI 結構輸出、預留額度及無執行權限的附件|格式修復消耗額度，供應商費率需版本化|
|07|先定義文件，版本選擇延至 P1-01，避免臆測套件相容性|未驗證前無法保證安裝、建置與執行|
|08|專案目錄未獨立管理 Git，Phase 0 僅寫指定文件|開始分支協作前先確立專案儲存庫邊界|

## Phase 1 實作補充

- ADR 09 已依本機套件 metadata、engines 與 peerDependencies 選定 Node 24.24.0、pnpm 10.23.0、Nuxt 4.7.1、Vue 3.5.47、Nuxt UI 4.13.2、Tailwind 4.3.5、Pinia 4.1.0、VueUse 15.1.0、Zod 4.6.7、TS 6.0.3。Lucide 由本機 Iconify 集合提供。隔離離線快取與程式碼，devframe 固定 1.4.0 以配合 @devframes/agentic，嚴格 peer 檢查通過。更新時同時評估兩者。參考 [Nuxt 安裝](https://nuxt.com/docs/4.x/getting-started/installation) 及 [Nuxt UI](https://ui.nuxt.com/docs/getting-started/installation/nuxt)。
- ADR 10 本期僅提供本機模擬。為避免瀏覽器共用可變偏好，設定存於可驗證的 HttpOnly Cookie，無機密與身分資訊，模擬用量固定零。正式 API 前須加入授權、速率限制與額度管理。
- ADR 11 工作副本由桌面既有 HEAD 本地複製，工具只新增缺少檔案，先比對清單與既有內容，不碰 README 和 Git 索引。桌面版保持原分支，使用者切換分支後再同步。
