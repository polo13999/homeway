# Homeway 開發治理文件

本資料夾定義 Homeway 房地產出租買賣平台在開發前必須遵守的產品目標、角色分工、開發規則、SOP、MVP 範圍、資料模型、品質檢查與安全準則。

## 專案定位

Homeway 是以台灣市場為核心的專業土地與房屋出租買賣平台。初期支援土地、住宅、店面、商辦、廠房、農地等物件類型，MVP 階段聚焦於刊登與媒合，不處理付款、合約與線上簽約。

## 文件索引

- `project-goals.md`：專案目標與成功標準。
- `product-scope.md`：產品範圍、使用者角色與 MVP 邊界。
- `development-roles.md`：開發團隊角色與職責。
- `development-rules.md`：開發規則與決策原則。
- `development-sop.md`：需求、設計、開發、測試、驗收、部署 SOP。
- `mvp-roadmap.md`：MVP 階段路線圖。
- `roadmap-log.md`：重大目標、改版與決策紀錄。
- `data-model-notes.md`：資料模型初步規劃。
- `qa-checklist.md`：品質檢查清單。
- `security-guidelines.md`：安全、隱私與審核準則。
- `i18n-guidelines.md`：多國語言規劃與文案規則。
- `technical-stack.md`：技術棧決策與採用範圍。
- `graphql-guidelines.md`：GraphQL、Apollo 與 graphql-ws 開發準則。
- `agents/`：各開發代理角色說明。

## 共識

- 主要市場：台灣。
- 初期物件：土地、住宅、店面、商辦、廠房、農地。
- 初期交易深度：刊登與媒合。
- 會員角色：一般用戶、屋主/地主、仲介、管理員。
- 文件策略：以繁體中文作為主要協作語言，產品與技術設計需支援多國語言。
- 技術方向：Next.js、TypeScript、Apollo GraphQL、graphql-ws、Prisma、PostgreSQL。
- 重大目標、產品方向、技術架構或改版決策需同步更新 roadmap 紀錄。
