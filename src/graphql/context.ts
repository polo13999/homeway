import { cookies } from "next/headers"
import { GraphQLError } from "graphql"
import type { User, UserRole } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth"

export interface GraphQLContext {
  user: User | null
}

export async function createContext(): Promise<GraphQLContext> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return { user: null }

  const session = await verifySessionToken(token)
  if (!session) return { user: null }

  const user = await prisma.user.findUnique({ where: { id: session.sub } })
  if (!user || !user.isActive) return { user: null }

  return { user }
}

// ---------- 授權輔助 (權限一律在後端檢查) ----------

export function requireAuth(ctx: GraphQLContext): User {
  if (!ctx.user) {
    throw new GraphQLError("請先登入", { extensions: { code: "UNAUTHENTICATED" } })
  }
  return ctx.user
}

export function requireRole(ctx: GraphQLContext, roles: UserRole[]): User {
  const user = requireAuth(ctx)
  if (!roles.includes(user.role)) {
    throw new GraphQLError("權限不足", { extensions: { code: "FORBIDDEN" } })
  }
  return user
}

export function forbidden(message = "權限不足"): never {
  throw new GraphQLError(message, { extensions: { code: "FORBIDDEN" } })
}

export function notFound(message = "找不到資料"): never {
  throw new GraphQLError(message, { extensions: { code: "NOT_FOUND" } })
}

export function badInput(message: string): never {
  throw new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } })
}
