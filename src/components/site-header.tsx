"use client"

import { useTranslations } from "next-intl"
import { useQuery, useMutation } from "@apollo/client"
import { Link, useRouter } from "@/i18n/routing"
import { ME_QUERY, LOGOUT_MUTATION } from "@/graphql/operations"

interface MeData {
  me: { id: string; name: string; role: string } | null
}

export function SiteHeader() {
  const t = useTranslations("nav")
  const tb = useTranslations("brand")
  const router = useRouter()
  const { data, loading } = useQuery<MeData>(ME_QUERY)
  const [logout] = useMutation(LOGOUT_MUTATION)

  const me = data?.me
  const isAdmin = me?.role === "ADMIN"
  const canList = me?.role === "OWNER" || me?.role === "AGENT" || me?.role === "ADMIN"

  async function handleLogout() {
    await logout()
    router.refresh()
    window.location.reload()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold">
            H
          </span>
          <span className="text-lg font-bold text-foreground">{tb("name")}</span>
        </Link>

        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <Link href="/listings" className="rounded-md px-3 py-2 text-foreground hover:bg-muted">
            {t("listings")}
          </Link>
          {canList && (
            <Link href="/dashboard" className="rounded-md px-3 py-2 text-foreground hover:bg-muted">
              {t("dashboard")}
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="rounded-md px-3 py-2 text-foreground hover:bg-muted">
              {t("admin")}
            </Link>
          )}

          {!loading && me ? (
            <button
              onClick={handleLogout}
              className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted"
            >
              {t("logout")}
            </button>
          ) : (
            !loading && (
              <>
                <Link href="/login" className="rounded-md px-3 py-2 text-foreground hover:bg-muted">
                  {t("login")}
                </Link>
                <Link
                  href="/register"
                  className="rounded-md bg-primary px-3 py-2 font-medium text-primary-foreground hover:opacity-90"
                >
                  {t("register")}
                </Link>
              </>
            )
          )}
        </nav>
      </div>
    </header>
  )
}
