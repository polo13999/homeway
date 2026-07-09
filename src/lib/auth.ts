import { SignJWT, jwtVerify } from "jose"
import bcrypt from "bcryptjs"
import type { UserRole } from "@prisma/client"

export const SESSION_COOKIE = "homeway_session"
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7 // 7 天

function getSecret(): Uint8Array {
  const secret =
    process.env.SESSION_SECRET ||
    process.env.NEON_AUTH_COOKIE_SECRET ||
    "dev-only-insecure-secret-change-me"
  return new TextEncoder().encode(secret)
}

export interface SessionPayload {
  sub: string // user id
  role: UserRole
  email: string
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getSecret())
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    if (!payload.sub) return null
    return {
      sub: payload.sub,
      role: payload.role as UserRole,
      email: payload.email as string,
    }
  } catch {
    return null
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE_SECONDS,
}
