import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { NextIntlClientProvider, hasLocale } from "next-intl"
import { getMessages, getTranslations } from "next-intl/server"
import { Noto_Sans_TC } from "next/font/google"
import { routing } from "@/i18n/routing"
import { Providers } from "@/components/providers"
import { SiteHeader } from "@/components/site-header"
import "../globals.css"

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "brand" })
  return {
    title: `${t("name")} - ${t("tagline")}`,
    description: t("tagline"),
  }
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const messages = await getMessages({ locale })

  return (
    <html lang={locale} className={`${notoSansTC.variable} bg-background`}>
      <body className="font-sans antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
                {"© "}
                {new Date().getFullYear()} Homeway
              </footer>
            </div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
