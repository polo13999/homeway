# 技術棧決策

## 核心決策

Homeway 採用 Next.js、TypeScript、Apollo GraphQL、graphql-ws、Prisma、PostgreSQL 作為主要開發方向。

## 前端

- Next.js。
- TypeScript。
- Apollo Client。
- 多國語言工具，優先評估 next-intl 或同級方案。
- UI 樣式工具需符合專業房地產平台需求，可評估 Tailwind CSS 或既有設計系統。

## 後端

- GraphQL API。
- Apollo Server、GraphQL Yoga 或等效可維護方案。
- graphql-ws 用於 GraphQL Subscription。
- Prisma ORM。
- PostgreSQL。

## 即時功能策略

graphql-ws 只用於真正需要即時更新的功能。MVP 初期可先支援：

- 新詢問通知。
- 新物件送審通知。
- 審核狀態更新通知。

不建議 MVP 第一階段把所有列表、狀態與後台資料都做成即時同步，避免系統複雜度過早升高。

## 不建議做法

- 不把圖片檔案直接塞進 GraphQL mutation。
- 不讓前端決定權限結果。
- 不在 resolver 中任意展開深層關聯。
- 不把幣別、面積單位、語系文案寫死在頁面中。

## 圖片與檔案

圖片上傳建議使用獨立 upload API 或 object storage flow。GraphQL 只保存圖片 metadata、排序、替代文字與關聯資料。

## 搜尋策略

房地產搜尋是核心流程，GraphQL schema 需針對搜尋條件設計清楚 input。PostgreSQL 索引需支援：

- 縣市與行政區。
- 物件類型。
- 出租或出售。
- 價格範圍。
- 坪數範圍。
- 上架狀態。

## 採用原則

- MVP 先完成穩定的 query 與 mutation。
- subscription 只用於高價值通知。
- schema 變更需同步文件、型別與測試。
- Prisma migration 需可追蹤並可回復。
