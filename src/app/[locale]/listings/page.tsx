import { Suspense } from "react"
import { getTranslations } from "next-intl/server"
import { ListingSearch } from "@/components/listing-search"

export default async function ListingsPage() {
  const t = await getTranslations("listings")
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-foreground">{t("title")}</h1>
      <Suspense fallback={null}>
        <ListingSearch />
      </Suspense>
    </div>
  )
}
