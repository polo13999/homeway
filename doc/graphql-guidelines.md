# GraphQL 開發準則

## 目標

GraphQL 用於統一 Homeway 的資料讀取、寫入與部分即時通知，讓前端可依頁面需求取得物件、會員、收藏、詢問與審核資料。

## Schema 原則

- schema 命名需清楚對應產品語意。
- query、mutation、subscription 需分工明確。
- input type 需明確驗證搜尋、刊登、審核與聯絡欄位。
- enum 需用於固定類型，例如物件類型、交易目的、刊登狀態、會員角色。
- 不暴露資料庫內部欄位或不必要系統資訊。

## Query

Query 適合：

- 物件列表。
- 物件詳情。
- 會員自己的收藏。
- 刊登者自己的物件。
- 管理員審核列表。

搜尋 query 必須支援分頁，並限制單次查詢數量。

## Mutation

Mutation 適合：

- 建立與更新物件。
- 送審、退件、通過、下架。
- 收藏與取消收藏。
- 建立詢問或聯絡紀錄。
- 管理員處理檢舉。

所有 mutation 都必須在 resolver 驗證使用者身分與角色。

## Subscription

Subscription 使用 graphql-ws。MVP 初期只建議支援：

- 新詢問通知。
- 新物件送審通知。
- 審核狀態更新通知。

Subscription payload 不得包含不必要個資。使用者只能訂閱自己有權限接收的事件。

## Resolver 規則

- 權限檢查必須在 resolver 或 service 層執行。
- 避免 N+1 查詢，必要時使用 DataLoader 或等效機制。
- 錯誤格式需一致。
- 不信任前端傳入的 user id、role 或 ownership。
- 敏感欄位需依角色裁切。

## Apollo Client 規則

- 前端 query fragment 需依頁面需求拆分。
- cache policy 需針對列表、詳情、會員狀態分別設計。
- mutation 後需更新 cache 或重新查詢必要資料。
- subscription 只連接必要頁面或通知區域。

## 測試要求

- 測試 query 權限。
- 測試 mutation 權限。
- 測試搜尋分頁與篩選。
- 測試 subscription 是否只發給有權限的使用者。
- 測試錯誤訊息不洩漏內部資訊。
