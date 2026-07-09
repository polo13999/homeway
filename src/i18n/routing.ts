import { defineRouting } from "next-intl/routing"
import { createNavigation } from "next-intl/navigation"

export const routing = defineRouting({
  // 第一階段以繁體中文為預設,已預留多語架構
  locales: ["zh-TW", "en"],
  defaultLocale: "zh-TW",
})

export type Locale = (typeof routing.locales)[number]

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
