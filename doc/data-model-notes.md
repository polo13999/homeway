# 資料模型初稿

## User

會員資料。

- id
- name
- email
- phone
- role
- status
- locale
- created_at
- updated_at

## UserRole

角色建議：

- general_user
- owner
- agent
- admin

## Listing

物件主資料。

- id
- title
- description
- listing_type
- property_type
- status
- price
- price_unit
- area_size
- area_unit
- city
- district
- address
- latitude
- longitude
- owner_user_id
- agent_user_id
- published_at
- created_at
- updated_at

## ListingType

交易目的：

- rent
- sale

## PropertyType

物件類型：

- land
- residential
- storefront
- office
- factory
- farmland

## ListingImage

物件圖片。

- id
- listing_id
- url
- alt_text
- sort_order
- created_at

## ListingFeature

物件特色與設備。

- id
- listing_id
- key
- value

## Inquiry

媒合或聯絡紀錄。

- id
- listing_id
- requester_user_id
- owner_user_id
- message
- contact_method
- status
- created_at

## Favorite

收藏紀錄。

- id
- user_id
- listing_id
- created_at

## ReviewLog

審核紀錄。

- id
- listing_id
- reviewer_user_id
- action
- reason
- created_at

## Report

檢舉紀錄。

- id
- listing_id
- reporter_user_id
- reason
- status
- resolved_by
- created_at
- resolved_at

## i18n Translation

多國語言文案或可翻譯內容。

- id
- entity_type
- entity_id
- locale
- field_name
- value
- created_at
- updated_at

## 設計注意事項

- 地址資料需符合台灣縣市與行政區。
- 價格需支援出租與出售不同顯示方式。
- 面積需先以坪為主要呈現，保留轉換其他單位的能力。
- 聯絡資訊不可在未授權情況下大量外露。
- 審核紀錄與檢舉紀錄需保留，不應被一般使用者讀取。
