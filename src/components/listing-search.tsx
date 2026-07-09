"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { useQuery } from "@apollo/client"
import { LISTINGS_QUERY } from "@/graphql/operations"
import { ListingCard, type ListingCardData } from "./listing-card"

const PROPERTY_TYPES = ["LAND", "RESIDENTIAL", "SHOP", "OFFICE", "FACTORY", "FARMLAND"]
const TRANSACTION_TYPES = ["RENT", "SALE"]
const SORTS = ["NEWEST", "PRICE_ASC", "PRICE_DESC"]
const PAGE_SIZE = 12

interface Data {
  listings: { total: number; hasMore: boolean; items: ListingCardData[] }
}

export function ListingSearch() {
  const t = useTranslations()
  const params = useSearchParams()

  const [keyword, setKeyword] = useState(params.get("keyword") ?? "")
  const [propertyType, setPropertyType] = useState(params.get("propertyType") ?? "")
  const [transactionType, setTransactionType] = useState(params.get("transactionType") ?? "")
  const [city, setCity] = useState(params.get("city") ?? "")
  const [sort, setSort] = useState("NEWEST")
  const [limit, setLimit] = useState(PAGE_SIZE)

  const filter = useMemo(
    () => ({
      keyword: keyword || undefined,
      propertyType: propertyType || undefined,
      transactionType: transactionType || undefined,
      city: city || undefined,
    }),
    [keyword, propertyType, transactionType, city],
  )

  const { data, loading, error } = useQuery<Data>(LISTINGS_QUERY, {
    variables: { filter, sort, limit, offset: 0 },
  })

  const items = data?.listings.items ?? []
  const total = data?.listings.total ?? 0

  function clearFilters() {
    setKeyword("")
    setPropertyType("")
    setTransactionType("")
    setCity("")
    setSort("NEWEST")
    setLimit(PAGE_SIZE)
  }

  const selectCls =
    "w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground outline-none focus:border-primary"

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="h-fit rounded-lg border border-border bg-card p-4">
        <h2 className="mb-4 font-semibold text-foreground">{t("listings.filters")}</h2>
        <div className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm text-muted-foreground">{t("listings.keyword")}</label>
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className={selectCls}
              placeholder={t("home.searchPlaceholder")}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm text-muted-foreground">{t("listings.propertyType")}</label>
            <select value={propertyType} onChange={(e) => setPropertyType(e.target.value)} className={selectCls}>
              <option value="">{t("listings.all")}</option>
              {PROPERTY_TYPES.map((p) => (
                <option key={p} value={p}>
                  {t(`propertyType.${p}` as never)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-muted-foreground">{t("listings.transactionType")}</label>
            <select value={transactionType} onChange={(e) => setTransactionType(e.target.value)} className={selectCls}>
              <option value="">{t("listings.all")}</option>
              {TRANSACTION_TYPES.map((p) => (
                <option key={p} value={p}>
                  {t(`transactionType.${p}` as never)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-muted-foreground">{t("listings.city")}</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className={selectCls} placeholder="台北市" />
          </div>
          <button
            onClick={clearFilters}
            className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
          >
            {t("listings.clear")}
          </button>
        </div>
      </aside>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{t("listings.resultsCount", { count: total })}</p>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-md border border-input bg-card px-3 py-1.5 text-sm text-foreground outline-none focus:border-primary">
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {t(`sort.${s}` as never)}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="py-12 text-center text-destructive">{t("common.error")}</p>}
        {loading && items.length === 0 && (
          <p className="py-12 text-center text-muted-foreground">{t("common.loading")}</p>
        )}
        {!loading && items.length === 0 && !error && (
          <p className="py-12 text-center text-muted-foreground">{t("listings.empty")}</p>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>

        {data?.listings.hasMore && (
          <div className="mt-8 text-center">
            <button
              onClick={() => setLimit((l) => l + PAGE_SIZE)}
              className="rounded-md border border-border px-6 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              {t("listings.loadMore")}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
