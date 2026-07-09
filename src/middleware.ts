import createMiddleware from "next-intl/middleware"
import { routing } from "./i18n/routing"

export default createMiddleware(routing)

export const config = {
  // 略過 api、GraphQL、靜態資源
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
}
