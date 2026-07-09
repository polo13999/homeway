import Image from "next/image"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/routing"
import { HomeSearch } from "@/components/home-search"
import { FeaturedListings } from "@/components/featured-listings"

const CATEGORIES = ["LAND", "RESIDENTIAL", "SHOP", "OFFICE", "FACTORY", "FARMLAND"] as const

export default async function HomePage() {
  const t = await getTranslations()

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src="/images/hero.png" alt="" fill priority className="object-cover" />
          <div className="absolute inset-0 bg-foreground/55" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-24 text-center sm:py-32">
          <h1 className="text-balance text-3xl font-bold text-card sm:text-5xl">{t("home.heroTitle")}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-pretty text-base text-card/90 sm:text-lg">
            {t("home.heroSubtitle")}
          </p>
          <div className="mx-auto mt-8 max-w-xl">
            <HomeSearch />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-6 text-xl font-bold text-foreground">{t("home.categories")}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/listings?propertyType=${cat}`}
              className="flex flex-col items-center gap-2 rounded-lg border border-border bg-card p-4 text-center transition-colors hover:border-primary hover:text-primary"
            >
              <span className="text-sm font-medium">{t(`propertyType.${cat}` as never)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">{t("home.featured")}</h2>
          <Link href="/listings" className="text-sm font-medium text-primary hover:underline">
            {t("home.viewAll")}
          </Link>
        </div>
        <FeaturedListings />
      </section>
    </div>
  )
}
