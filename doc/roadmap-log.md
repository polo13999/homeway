# Roadmap 紀錄

本文件記錄 Homeway 的重大目標制定、重大改版、技術方向變更與產品範圍調整。後續開發時，任何 agent 或開發人員都應先參考本文件，避免遺失決策脈絡。

## 記錄規則

遇到下列情況必須更新本文件：

- 新增、移除或調整主要產品目標。
- 調整 MVP 範圍。
- 調整主要使用者角色。
- 調整主要物件類型或交易模式。
- 調整核心技術棧。
- 新增重大功能模組。
- 進行會影響使用者流程、資料模型、權限或部署方式的改版。

每筆紀錄需包含：

- 日期。
- 類型。
- 決策摘要。
- 原因。
- 影響範圍。
- 相關文件。
- 狀態。

## 狀態定義

- planned：已決定，尚未開始。
- in_progress：正在執行。
- shipped：已完成並合併或上線。
- changed：後續已被新決策調整。
- cancelled：已取消。

## 紀錄

### 2026-07-09：建立開發治理與 MVP 方向

- 類型：產品目標 / 開發治理。
- 決策摘要：Homeway 初期定位為台灣市場的專業土地與房屋出租買賣平台，MVP 聚焦刊登與媒合。
- 原因：先建立產品範圍、角色分工與開發規則，避免直接開發造成方向混亂。
- 影響範圍：產品範圍、開發角色、SOP、MVP roadmap、資料模型、安全與 QA。
- 相關文件：
  - `project-goals.md`
  - `product-scope.md`
  - `development-roles.md`
  - `development-rules.md`
  - `development-sop.md`
  - `mvp-roadmap.md`
- 狀態：shipped。

### 2026-07-09：確認初期支援範圍

- 類型：產品範圍。
- 決策摘要：主要市場為台灣；初期支援土地、住宅、店面、商辦、廠房、農地；交易深度只做刊登與媒合；會員角色為一般用戶、屋主/地主、仲介、管理員；文件與產品需支援多國語言。
- 原因：明確 MVP 邊界與使用者角色，讓資料模型、權限與 UI 流程可先收斂。
- 影響範圍：產品範圍、資料模型、會員權限、多國語言策略。
- 相關文件：
  - `README.md`
  - `product-scope.md`
  - `data-model-notes.md`
  - `i18n-guidelines.md`
- 狀態：shipped。

### 2026-07-09：確認主要技術棧

- 類型：技術架構。
- 決策摘要：採用 Next.js、TypeScript、Apollo GraphQL、graphql-ws、Prisma、PostgreSQL。MVP 先完成穩定 query 與 mutation，subscription 只做必要即時通知。
- 原因：房地產平台需要 SEO、清楚頁面結構、多國語言、複雜關聯資料查詢與部分即時通知。
- 影響範圍：前端、後端、資料庫、DevOps、QA、安全。
- 相關文件：
  - `technical-stack.md`
  - `graphql-guidelines.md`
  - `agents/FRONTEND_AGENT.md`
  - `agents/BACKEND_AGENT.md`
  - `agents/DATABASE_AGENT.md`
  - `agents/DEVOPS_AGENT.md`
  - `agents/QA_AGENT.md`
  - `agents/SECURITY_AGENT.md`
- 狀態：shipped。

### 2026-07-09：建立 roadmap 紀錄制度

- 類型：開發治理。
- 決策摘要：未來制定重大目標或進行重大改版時，必須同步更新 roadmap 紀錄，保留決策時間、原因、影響範圍、相關文件與狀態。
- 原因：讓後續開發和 agent 協作時能快速參考歷史決策，避免重複討論或遺失背景。
- 影響範圍：SOP、PM 職責、產品決策、文件維護流程。
- 相關文件：
  - `roadmap-log.md`
  - `development-sop.md`
  - `development-rules.md`
  - `agents/PM_AGENT.md`
  - `agents/PRODUCT_AGENT.md`
- 狀態：shipped。
