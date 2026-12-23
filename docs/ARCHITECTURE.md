# 系統架構｜預計實作
採 Nuxt 模組化單體，同一份型別契約與部署映像。長任務由獨立 worker 程序從 PostgreSQL 領取，HTTP 不等待模型。初期以記憶體 fixture 模擬，正式模式才啟動持久化工作。
```mermaid
flowchart TD
  UI[Nuxt 4 / Vue 3] -->|REST / SSE| API[Nitro]
  API --> Guard[Session / 權限 / Zod]
  Guard --> Service[專案與流程服務]
  Service --> Repo[Repository]
  Repo --> Mock[記憶體模擬]
  Repo --> DB[(PostgreSQL / Prisma)]
  DB -->|領取工作| Worker[Orchestrator]
  Worker --> Provider[Provider Adapter]
  Provider --> Fixture[MockAIProvider]
  Provider --> Claude[AnthropicProvider]
  Worker -->|交易寫入結果及事件| DB
  DB -->|按游標讀取| API
```

## 邊界與依賴
- app/pages 放薄路由，app/features/{projects,workspace,tasks,agents,documents,settings,dashboard,landing} 各有 components、composables、api、stores。元件只傳意圖。VueUse 管理互動，Pinia 只存跨頁狀態，SSR 每請求隔離。Nuxt UI、Tailwind 和 Lucide 組共用元件。翻譯按 feature 分檔。
- app/lib/api 統一 HTTP、錯誤、取消和回應 Zod，事件訂閱另封裝，換專案卸載。shared/contracts 只放可公開 schema 與推導型別。TypeScript strict，外部值先視為 unknown，例外需說明。
- server/api/v1 是路由轉接，server/services 控管授權、交易、版本和業務規則，server/repositories 隔離 Prisma。server/ai/{providers,agents,templates} 與 server/worker 僅供伺服器。依賴從外到內，領域不 import UI 或特定 SDK。
- 資料模式 memory / postgres 與 AI 模式 mock / anthropic 分離。Phase 1–2 固定 memory + mock，重啟清空，僅本機示範。Phase 3 允許 postgres + mock，Phase 4 才能明確選真實服務。正式環境缺設定即拒啟動，禁止無提示降級。Mock 回應走相同 REST 與 schema，畫面、檔案、事件均註明來源。
- [模型](DATA_MODEL.md) 定義唯一性，[契約](API_CONTRACT.md) 定義外部行為，[流程](AI_WORKFLOW.md) 定義狀態機。UI 只顯示已授權快照，SSE 為增量通知，資料庫是事實來源。

## 信任界線
正式登入規劃 OIDC 授權碼與 PKCE、state、nonce，驗證 issuer/audience/時效，以 issuer + subject 建身分。伺服器管理可撤銷 session，Cookie 使用 Secure、HttpOnly、SameSite=Lax，登入輪替，寫入驗 Origin 與 CSRF，私有回應 no-store。每次 API、匯出、事件重連及背景寫入均再查權限。跨專案查詢在 repository 即帶 projectId。限制 body、分頁、AI 輸入、每人與 IP 頻率，正式多副本共用計數。機密只從 server runtime 讀取，日誌排除 cookie、原始提示、模型全文與金鑰。
Markdown 禁原生 HTML，解析後以允許清單清理，僅允許安全連結，停用外部圖片。Mermaid 僅允許 flowchart / erDiagram 子集，strict、停用 HTML label、click、初始化指令、外部資源；限制節點、長度、時間，隔離渲染及清理 SVG，失敗退回文字。程式碼一律跳脫，下載 attachment + nosniff，檔名由固定清單生成。未來執行須獨立沙箱。AI 文字無工具權限。

## 運維設計
Phase 7 以 pnpm lockfile、多階段非 root Docker、Compose web / worker / db、一次性 migration。GitHub Actions 在 PR 跑 verify 與 Playwright，合併建不可變映像，測試環境煙測、人工放行後部署，失敗回前版，破壞性 schema 先拆 expand / contract 並演練備份還原。SSE 代理關閉緩衝且閒置逾時長於心跳。觀察 requestId、runId、失敗分類、工作積壓、斷線及用量，避免以使用者內容作標籤。上線前驗證可用模型、地區、備援與保留政策。
