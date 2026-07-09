"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/routing"

export function HomeSearch() {
  const t = useTranslations("home")
  const router = useRouter()
  const [keyword, setKeyword] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = keyword.trim()
    router.push(q ? `/listings?keyword=${encodeURIComponent(q)}` : "/listings")
  }

  return (
    <form onSubmit={submit} className="flex gap-2 rounded-lg bg-card p-2 shadow-lg">
      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder={t("searchPlaceholder")}
        className="flex-1 rounded-md bg-transparent px-3 py-2 text-foreground outline-none placeholder:text-muted-foreground"
        aria-label={t("searchPlaceholder")}
      />
      <button
        type="submit"
        className="rounded-md bg-primary px-5 py-2 font-medium text-primary-foreground hover:opacity-90"
      >
        {t("searchButton")}
      </button>
    </form>
  )
}
