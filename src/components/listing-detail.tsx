"use client"

import { useState } from "react"
import Image from "next/image"
import { useQuery, useMutation } from "@apollo/client"
import { useTranslations } from "next-intl"
import {
  LISTING_QUERY,
  TOGGLE_FAVORITE_MUTATION,
  CREATE_INQUIRY_MUTATION,
  CREATE_REPORT_MUTATION,
  ME_QUERY,
} from "@/graphql/operations"
import { formatPrice } from "@/lib/format"

export function ListingDetail({ id }: { id: string }) {
  const t = useTranslations()
  const { data, loading, error } = useQuery(LISTING_QUERY, { variables: { id } })
  const { data: meData } = useQuery(ME_QUERY)
  const me = meData?.me

  const [toggleFavorite] = useMutation(TOGGLE_FAVORITE_MUTATION, {
    refetchQueries: [{ query: LISTING_QUERY, variables: { id } }],
  })
  const [createInquiry, { loading: inquiryLoading }] = useMutation(CREATE_INQUIRY_MUTATION)
  const [createReport, { loading: reportLoading }] = useMutation(CREATE_REPORT_MUTATION)

  const [message, setMessage] = useState("")
  const [inquirySent, setInquirySent] = useState(false)
  const [showReport, setShowReport] = useState(false)
  const [reportReason, setReportReason] = useState("")
  const [reportSent, setReportSent] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  if (loading) {
    return <p className="py-16 text-center text-muted-foreground">{t("common.loading")}</p>
  }
  if (error || !data?.listing) {
    return <p className="py-16 text-center text-muted-foreground">{t("common.notFound")}</p>
  }

  const listing = data.listing
  const images: { url: string; alt?: string | null }[] = listing.images?.length
    ? listing.images
    : [{ url: "/images/hero.png", alt: listing.title }]

  async function handleFavorite() {
    setActionError(null)
    if (!me) {
      setActionError(t("detail.loginToContact"))
      return
    }
    try {
      await toggleFavorite({ variables: { listingId: id } })
    } catch (e) {
      setActionError(e instanceof Error ? e.message : t("common.error"))
    }
  }

  async function handleInquiry(e: React.FormEvent) {
    e.preventDefault()
    setActionError(null)
    try {
      await createInquiry({
        variables: {
          input: {
            listingId: id,
            message,
            contactName: me?.name ?? "",
            contactEmail: me?.email,
          },
        },
      })
      setInquirySent(true)
      setMessage("")
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t("common.error"))
    }
  }

  async function handleReport(e: React.FormEvent) {
    e.preventDefault()
    setActionError(null)
    try {
      await createReport({ variables: { input: { listingId: id, reason: reportReason } } })
      setReportSent(true)
      setShowReport(false)
      setReportReason("")
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t("common.error"))
    }
  }

  const isRent = listing.transactionType === "RENT"

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
          <Image src={images[0].url || "/placeholder.svg"} alt={listing.title} fill className="object-cover" />
        </div>
        {images.length > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {images.slice(1, 5).map((img, i) => (
              <div key={i} className="relative aspect-video overflow-hidden rounded-md bg-muted">
                <Image src={img.url || "/placeholder.svg"} alt={img.alt || ""} fill className="object-cover" />
              </div>
            ))}
          </div>
        )}

        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
              {t(`transactionType.${listing.transactionType}` as never)}
            </span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {t(`propertyType.${listing.propertyType}` as never)}
            </span>
          </div>
          <h1 className="mt-3 text-balance text-2xl font-bold text-foreground">{listing.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {listing.city} {listing.district}
            {listing.address ? ` · ${listing.address}` : ""}
          </p>
          <p className="mt-4 text-3xl font-bold text-primary">
            {isRent && (
              <span className="mr-1 text-sm font-normal text-muted-foreground">{t("detail.monthlyRent")}</span>
            )}
            {"NT$ "}
            {formatPrice(listing.price)}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-6 sm:grid-cols-3">
            {listing.areaPing != null && (
              <div>
                <dt className="text-xs text-muted-foreground">{t("detail.area")}</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {listing.areaPing} {t("detail.ping")}
                </dd>
              </div>
            )}
            {listing.rooms != null && (
              <div>
                <dt className="text-xs text-muted-foreground">{t("detail.rooms")}</dt>
                <dd className="mt-1 font-medium text-foreground">{listing.rooms}</dd>
              </div>
            )}
            {listing.floor != null && (
              <div>
                <dt className="text-xs text-muted-foreground">{t("detail.floor")}</dt>
                <dd className="mt-1 font-medium text-foreground">
                  {listing.floor}
                  {listing.totalFloors ? ` / ${listing.totalFloors}` : ""}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 border-t border-border pt-6">
            <h2 className="mb-2 font-semibold text-foreground">{t("detail.description")}</h2>
            <p className="whitespace-pre-line text-pretty leading-relaxed text-muted-foreground">
              {listing.description}
            </p>
          </div>
        </div>
      </div>

      <aside className="lg:col-span-1">
        <div className="sticky top-4 rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-medium text-foreground">{t("detail.postedBy")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{listing.owner?.name}</p>

          <button
            onClick={handleFavorite}
            className="mt-4 w-full rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {listing.isFavorited ? t("detail.saved") : t("detail.save")}
          </button>

          {actionError && <p className="mt-3 text-sm text-destructive">{actionError}</p>}

          <div className="mt-5 border-t border-border pt-5">
            <h3 className="font-semibold text-foreground">{t("detail.contactTitle")}</h3>
            {inquirySent ? (
              <p className="mt-2 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
                {t("detail.inquirySent")}
              </p>
            ) : me ? (
              <form onSubmit={handleInquiry} className="mt-3 space-y-3">
                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder={t("detail.messagePlaceholder")}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={inquiryLoading}
                  className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {inquiryLoading ? t("common.sending") : t("detail.sendInquiry")}
                </button>
              </form>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">{t("detail.loginToContact")}</p>
            )}
          </div>

          <div className="mt-5 border-t border-border pt-5">
            {reportSent ? (
              <p className="text-sm text-muted-foreground">{t("detail.reportSent")}</p>
            ) : showReport ? (
              <form onSubmit={handleReport} className="space-y-3">
                <textarea
                  required
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  rows={3}
                  placeholder={t("detail.reportPlaceholder")}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={reportLoading}
                    className="flex-1 rounded-lg bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground disabled:opacity-50"
                  >
                    {t("detail.submitReport")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReport(false)}
                    className="rounded-lg border border-border px-3 py-2 text-sm text-foreground"
                  >
                    {t("common.cancel")}
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => (me ? setShowReport(true) : setActionError(t("detail.loginToContact")))}
                className="text-sm text-muted-foreground hover:text-destructive"
              >
                {t("detail.report")}
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
