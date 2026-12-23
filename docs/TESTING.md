# 驗收與測試計畫
Phase 0 僅做文件檢查。比對指定路徑、相對連結、UTF-8、表格欄數、程式區塊、JSON、頁面、角色、狀態、實體與任務；人工追讀一條成功及失敗路徑。靜態檢查不代表 Mermaid 渲染、SDK、Zod 或系統測試通過。

## Phase 1 起的命令契約
|指令|完成標準|
|---|---|
|pnpm dev|啟動本地 Nuxt，無真實金鑰即可開模擬頁|
|pnpm lint|ESLint 零錯誤，禁止以任意停用規則通關|
|pnpm typecheck|Nuxt 與 Vue strict 型別檢查零錯誤|
|pnpm test|Vitest 非 watch 單元與 Vue Test Utils 元件測試|
|pnpm test:e2e|Playwright 隔離資料與瀏覽器情境|
|pnpm build|產出 production build 並記錄警告|
|pnpm verify|依序 lint、typecheck、test、build，任一步失敗即非零退出|

每階段實跑所有可用驗證並記錄環境、命令、退出狀態、案例數與未跑原因。verify 不取代 E2E。CI 使用固定 fixture、假時鐘與隔離測試庫，禁止一般測試發送付費請求。外部整合另列授權環境結果。

|案例 / 階段|方法與預期|
|---|---|
|T1 P01/P02/P10|元件注入慢、空、500、恢復與未知欄位，驗證骨架、空態、重試與拒絕非法輸出。Playwright 在 375/1440 寬度切換語系、主題，純鍵盤確認焦點|
|T2 P03–05/P07|載入各範例並雙擊建立僅一筆，搜尋換頁、複製後無歷史、取消刪除保留原件。A 依賴 B 再令 B 依賴 A 應 409，拖放失敗還原|
|T3 權限與資料|兩帳號跨專案猜 ID、下載或訂閱得 404，viewer 寫入 403。缺 CSRF 拒絕，過期 session 401，同版並寫只准一個，重送同鍵不重建，超限 429，軟刪後工作不可回寫|
|T4 P05/P09|mock 兩關等待不得偷跑。FE 成功 BE 逾時，僅重試 BE，QA 恰一次。注入壞 JSON、過額、租約過期、取消後遲到，驗證無污染與用量不重算。SSE 重播去重、撤權中斷|
|T5 P06/P08|注入 script、危險 URL、Mermaid click、路徑穿越，預期無執行或外連。還原新增版本，審閱中改稿拒絕舊核准，下載內容對應凍結清單|
|T6 協作|兩工作區同改 shared 合約須停交集，dry run 不改檔，未授權命令不執行|
|T7 部署|從乾淨映像完成 RoomBook 全流程，重啟 worker 後不重複發布，透過代理驗證 SSE，模擬部署失敗與資料還原|

缺陷需附案例、環境、輸入、期望、實際、去識別化日誌與回歸案例。不得用刪測試、略過型別或隱藏錯誤換取通過。

## Phase 1 在 Mac 重現
在專案根目錄使用 nvm use（若未有對應版本，先 nvm install），確認 pnpm 10.23.0。無須設定 .env。以下依序執行。

```bash
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm verify
PW_CHANNEL=chrome pnpm test:e2e
pnpm dev
```

E2E 使用已安裝的 Google Chrome。若採 Playwright 管理的 Chromium，先執行 pnpm exec playwright install chromium，再執行 pnpm test:e2e。測試會自行開啟 127.0.0.1:4127。無連接埠的伺服器驗收可執行以下指令，最後一次建置恢復一般 node-server 產物。

```bash
NITRO_PRESET=node pnpm build
node tests/integration/smoke.mjs
pnpm build
```

手動核對首頁六角色、FAQ、CTA，使用 Cmd/Ctrl + K 搜尋頁面與 Esc 關閉。儀表板切空白、載入範例、延遲、錯誤、重試。設定切英文與淺色，重新整理後保留，以另一個私密視窗驗證隔離。於 375px 與 1440px 核對無水平溢出、可見焦點、面板關閉後焦點復位、側欄與 Toast。
