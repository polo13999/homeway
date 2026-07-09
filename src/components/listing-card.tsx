"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/routing"
import { formatPrice } from "@/lib/format"

export interface ListingCardData {
  id: string
  title: string
  propertyType: string
  transactionType: string
  price: string
  areaPing?: number | null
  city: string
  district: string
  rooms?: number | null
  images: { id: string; url: string; alt?: string | null }[]
}

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const t = useTranslations()
  const isRent = listing.transactionType === "RENT"
  const cover = listing.images[0]?.url

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {cover ? (
          <Image
            src={cover || "/placeholder.svg"}
            alt={listing.images[0]?.alt || listing.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            {t(`propertyType.${listing.propertyType}` as never)}
          </div>
        )}
        <div className="absolute left-2 top-2 flex gap-1">
          <span className="rounded bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
            {t(`transactionType.${listing.transactionType}` as never)}
          </span>
          <span className="rounded bg-card/90 px-2 py-0.5 text-xs font-medium text-foreground">
            {t(`propertyType.${listing.propertyType}` as never)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 font-medium text-foreground">{listing.title}</h3>
        <p className="text-sm text-muted-foreground">
          {listing.city}
          {listing.district}
        </p>
        <div className="mt-auto flex items-end justify-between">
          <div className="text-lg font-bold text-primary">
            {isRent && <span className="mr-1 text-xs font-normal text-muted-foreground">{t("detail.monthlyRent")}</span>}
            {"NT$ "}
            {formatPrice(listing.price)}
          </div>
          {listing.areaPing ? (
            <div className="text-sm text-muted-foreground">
              {listing.areaPing} {t("detail.ping")}
            </div>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
