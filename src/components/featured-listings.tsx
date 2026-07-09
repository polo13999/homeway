"use client"

import { useQuery } from "@apollo/client"
import { useTranslations } from "next-intl"
import { LISTINGS_QUERY } from "@/graphql/operations"
import { ListingCard, type ListingCardData } from "./listing-card"

interface Data {
  listings: { items: ListingCardData[] }
}

export function FeaturedListings() {
  const t = useTranslations("common")
  const { data, loading, error } = useQuery<Data>(LISTINGS_QUERY, {
    variables: { sort: "NEWEST", limit: 6, offset: 0 },
  })

  if (loading) return <p className="py-8 text-center text-muted-foreground">{t("loading")}</p>
  if (error) return <p className="py-8 text-center text-destructive">{t("error")}</p>

  const items = data?.listings.items ?? []

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  )
}
