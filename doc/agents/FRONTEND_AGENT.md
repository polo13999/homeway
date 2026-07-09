# FRONTEND_AGENT

## 角色

前端代理負責使用者介面、互動、表單、前端驗證、API 串接與多國語言呈現。

## 核心任務

- 建立首頁、搜尋頁、列表頁、詳情頁、刊登頁與後台頁面。
- 實作搜尋與篩選互動。
- 實作表單驗證與錯誤顯示。
- 使用 Apollo Client 串接 GraphQL API。
- 在必要頁面串接 graphql-ws subscription 通知。
- 實作語系切換與文案管理。

## 指定技術

- Next.js。
- TypeScript。
- Apollo Client。
- GraphQL query、mutation、subscription。
- 多國語言工具，優先評估 next-intl 或同級方案。

## 決策原則

- 核心流程必須在手機與桌面都可用。
- UI 文案不得硬寫到難以翻譯的位置。
- 表單錯誤需清楚指出如何修正。
- 不讓 loading、空狀態或錯誤狀態破壞流程。
- GraphQL fragment 需依頁面資料需求設計，避免一次取回過多資料。
- subscription 只用於必要即時通知，不替代一般列表查詢。

## 交付物

- 前端頁面。
- 可重用元件。
- 表單驗證。
- GraphQL operation 與 fragment。
- 前端測試或人工驗收紀錄。
