import { cookies } from "next/headers"
import { GraphQLScalarType, Kind } from "graphql"
import { Prisma, ListingStatus, InquiryStatus, ReportStatus, UserRole } from "@prisma/client"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import {
  SESSION_COOKIE,
  createSessionToken,
  hashPassword,
  verifyPassword,
  sessionCookieOptions,
} from "@/lib/auth"
import {
  type GraphQLContext,
  requireAuth,
  requireRole,
  forbidden,
  notFound,
  badInput,
} from "./context"

const DateTime = new GraphQLScalarType({
  name: "DateTime",
  serialize: (value) => (value instanceof Date ? value.toISOString() : value),
  parseValue: (value) => new Date(value as string),
  parseLiteral: (ast) => (ast.kind === Kind.STRING ? new Date(ast.value) : null),
})

// ---------- 驗證 schema ----------

const registerSchema = z.object({
  email: z.string().email("Email 格式錯誤"),
  password: z.string().min(8, "密碼至少 8 碼"),
  name: z.string().min(1, "請輸入姓名"),
  phone: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
})

const listingSchema = z.object({
  title: z.string().min(3, "標題至少 3 字"),
  description: z.string().min(10, "描述至少 10 字"),
  price: z.string().regex(/^\d+$/, "價格必須為正整數"),
  areaPing: z.number().positive().optional().nullable(),
  city: z.string().min(1),
  district: z.string().min(1),
})

// ---------- 共用 select ----------

function isOwnerOrAdmin(userId: string, role: UserRole, ownerId: string): boolean {
  return role === UserRole.ADMIN || userId === ownerId
}

async function favoritedListingIds(userId: string | undefined, listingIds: string[]): Promise<Set<string>> {
  if (!userId || listingIds.length === 0) return new Set()
  const favs = await prisma.favorite.findMany({
    where: { userId, listingId: { in: listingIds } },
    select: { listingId: true },
  })
  return new Set(favs.map((f) => f.listingId))
}

export const resolvers = {
  DateTime,

  Listing: {
    price: (parent: { price: bigint | string }) => parent.price.toString(),
    owner: (parent: { ownerId: string; owner?: unknown }) =>
      parent.owner ?? prisma.user.findUnique({ where: { id: parent.ownerId } }),
    images: (parent: { id: string; images?: unknown }) =>
      parent.images ?? prisma.listingImage.findMany({ where: { listingId: parent.id }, orderBy: { sortOrder: "asc" } }),
    isFavorited: async (parent: { id: string; _favorited?: boolean }, _args: unknown, ctx: GraphQLContext) => {
      if (typeof parent._favorited === "boolean") return parent._favorited
      if (!ctx.user) return false
      const fav = await prisma.favorite.findUnique({
        where: { userId_listingId: { userId: ctx.user.id, listingId: parent.id } },
      })
      return Boolean(fav)
    },
  },

  Query: {
    me: (_p: unknown, _a: unknown, ctx: GraphQLContext) => ctx.user,

    listings: async (
      _p: unknown,
      args: {
        filter?: {
          keyword?: string
          propertyType?: string
          transactionType?: string
          city?: string
          district?: string
          minPrice?: string
          maxPrice?: string
          minPing?: number
          maxPing?: number
        }
        sort?: "NEWEST" | "PRICE_ASC" | "PRICE_DESC"
        limit?: number
        offset?: number
      },
      ctx: GraphQLContext,
    ) => {
      const f = args.filter ?? {}
      const limit = Math.min(args.limit ?? 12, 50)
      const offset = args.offset ?? 0

      const where: Prisma.ListingWhereInput = {
        status: ListingStatus.ACTIVE, // 公開查詢僅顯示已上架
        ...(f.propertyType ? { propertyType: f.propertyType as never } : {}),
        ...(f.transactionType ? { transactionType: f.transactionType as never } : {}),
        ...(f.city ? { city: f.city } : {}),
        ...(f.district ? { district: f.district } : {}),
        ...(f.keyword
          ? {
              OR: [
                { title: { contains: f.keyword, mode: "insensitive" } },
                { description: { contains: f.keyword, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(f.minPrice || f.maxPrice
          ? {
              price: {
                ...(f.minPrice ? { gte: BigInt(f.minPrice) } : {}),
                ...(f.maxPrice ? { lte: BigInt(f.maxPrice) } : {}),
              },
            }
          : {}),
        ...(f.minPing || f.maxPing
          ? {
              areaPing: {
                ...(f.minPing ? { gte: f.minPing } : {}),
                ...(f.maxPing ? { lte: f.maxPing } : {}),
              },
            }
          : {}),
      }

      const orderBy: Prisma.ListingOrderByWithRelationInput =
        args.sort === "PRICE_ASC"
          ? { price: "asc" }
          : args.sort === "PRICE_DESC"
            ? { price: "desc" }
            : { publishedAt: "desc" }

      const [items, total] = await Promise.all([
        prisma.listing.findMany({
          where,
          orderBy,
          take: limit,
          skip: offset,
          include: { images: { orderBy: { sortOrder: "asc" } }, owner: true },
        }),
        prisma.listing.count({ where }),
      ])

      const favSet = await favoritedListingIds(
        ctx.user?.id,
        items.map((i) => i.id),
      )
      const withFav = items.map((i) => ({ ...i, _favorited: favSet.has(i.id) }))

      return { items: withFav, total, hasMore: offset + items.length < total }
    },

    listing: async (_p: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const listing = await prisma.listing.findUnique({
        where: { id: args.id },
        include: { images: { orderBy: { sortOrder: "asc" } }, owner: true },
      })
      if (!listing) return null

      // 非公開狀態: 僅擁有者與管理員可見
      if (listing.status !== ListingStatus.ACTIVE) {
        if (!ctx.user || !isOwnerOrAdmin(ctx.user.id, ctx.user.role, listing.ownerId)) {
          return null
        }
      } else {
        // 上架物件累計瀏覽數
        await prisma.listing.update({ where: { id: listing.id }, data: { viewCount: { increment: 1 } } })
      }
      return listing
    },

    myListings: async (_p: unknown, _a: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      return prisma.listing.findMany({
        where: { ownerId: user.id },
        orderBy: { updatedAt: "desc" },
        include: { images: { orderBy: { sortOrder: "asc" } } },
      })
    },

    favorites: async (_p: unknown, _a: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const favs = await prisma.favorite.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: { listing: { include: { images: { orderBy: { sortOrder: "asc" } }, owner: true } } },
      })
      return favs.map((f) => ({ ...f.listing, _favorited: true }))
    },

    receivedInquiries: async (_p: unknown, _a: unknown, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      return prisma.inquiry.findMany({
        where: { toUserId: user.id },
        orderBy: { createdAt: "desc" },
        include: { listing: true, fromUser: true },
      })
    },

    pendingListings: async (_p: unknown, _a: unknown, ctx: GraphQLContext) => {
      requireRole(ctx, [UserRole.ADMIN])
      return prisma.listing.findMany({
        where: { status: ListingStatus.PENDING },
        orderBy: { createdAt: "asc" },
        include: { images: { orderBy: { sortOrder: "asc" } }, owner: true },
      })
    },

    reports: async (_p: unknown, args: { status?: ReportStatus }, ctx: GraphQLContext) => {
      requireRole(ctx, [UserRole.ADMIN])
      return prisma.report.findMany({
        where: args.status ? { status: args.status } : {},
        orderBy: { createdAt: "desc" },
        include: { listing: true, reporter: true },
      })
    },
  },

  Mutation: {
    register: async (_p: unknown, args: { input: z.input<typeof registerSchema> }) => {
      const parsed = registerSchema.safeParse(args.input)
      if (!parsed.success) badInput(parsed.error.issues[0].message)
      const input = parsed.data

      // 一般註冊不允許直接建立管理員帳號
      const role = input.role && input.role !== UserRole.ADMIN ? input.role : UserRole.USER

      const existing = await prisma.user.findUnique({ where: { email: input.email } })
      if (existing) badInput("此 Email 已被註冊")

      const user = await prisma.user.create({
        data: {
          email: input.email,
          passwordHash: await hashPassword(input.password),
          name: input.name,
          phone: input.phone,
          role,
        },
      })

      const token = await createSessionToken({ sub: user.id, role: user.role, email: user.email })
      ;(await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions)
      return { user }
    },

    login: async (_p: unknown, args: { input: { email: string; password: string } }) => {
      const { email, password } = args.input
      const user = await prisma.user.findUnique({ where: { email } })
      if (!user || !user.isActive) badInput("帳號或密碼錯誤")
      const ok = await verifyPassword(password, user.passwordHash)
      if (!ok) badInput("帳號或密碼錯誤")

      const token = await createSessionToken({ sub: user.id, role: user.role, email: user.email })
      ;(await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions)
      return { user }
    },

    logout: async () => {
      ;(await cookies()).set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 })
      return true
    },

    createListing: async (_p: unknown, args: { input: z.input<typeof listingSchema> & Record<string, unknown> }, ctx: GraphQLContext) => {
      const user = requireRole(ctx, [UserRole.OWNER, UserRole.AGENT, UserRole.ADMIN])
      const parsed = listingSchema.safeParse(args.input)
      if (!parsed.success) badInput(parsed.error.issues[0].message)
      const input = args.input

      return prisma.listing.create({
        data: {
          title: input.title,
          description: input.description,
          propertyType: input.propertyType as never,
          transactionType: input.transactionType as never,
          price: BigInt(input.price),
          areaPing: input.areaPing ?? null,
          city: input.city,
          district: input.district,
          address: (input.address as string) ?? null,
          rooms: (input.rooms as number) ?? null,
          bathrooms: (input.bathrooms as number) ?? null,
          floor: (input.floor as number) ?? null,
          totalFloors: (input.totalFloors as number) ?? null,
          ownerId: user.id,
          status: ListingStatus.DRAFT,
        },
        include: { images: true, owner: true },
      })
    },

    updateListing: async (_p: unknown, args: { id: string; input: Record<string, unknown> }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const listing = await prisma.listing.findUnique({ where: { id: args.id } })
      if (!listing) notFound("找不到物件")
      if (!isOwnerOrAdmin(user.id, user.role, listing.ownerId)) forbidden("只能編輯自己的物件")

      const parsed = listingSchema.safeParse(args.input)
      if (!parsed.success) badInput(parsed.error.issues[0].message)
      const input = args.input

      return prisma.listing.update({
        where: { id: args.id },
        data: {
          title: input.title as string,
          description: input.description as string,
          propertyType: input.propertyType as never,
          transactionType: input.transactionType as never,
          price: BigInt(input.price as string),
          areaPing: (input.areaPing as number) ?? null,
          city: input.city as string,
          district: input.district as string,
          address: (input.address as string) ?? null,
          rooms: (input.rooms as number) ?? null,
          bathrooms: (input.bathrooms as number) ?? null,
          floor: (input.floor as number) ?? null,
          totalFloors: (input.totalFloors as number) ?? null,
          // 編輯後若原為退件/上架,退回草稿等待重新送審
          status: listing.status === ListingStatus.ACTIVE ? ListingStatus.ACTIVE : ListingStatus.DRAFT,
        },
        include: { images: true, owner: true },
      })
    },

    submitListing: async (_p: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const listing = await prisma.listing.findUnique({ where: { id: args.id } })
      if (!listing) notFound("找不到物件")
      if (!isOwnerOrAdmin(user.id, user.role, listing.ownerId)) forbidden("只能送審自己的物件")
      if (![ListingStatus.DRAFT, ListingStatus.REJECTED].includes(listing.status)) {
        badInput("目前狀態無法送審")
      }
      return prisma.listing.update({
        where: { id: args.id },
        data: { status: ListingStatus.PENDING, reviewNote: null },
        include: { images: true, owner: true },
      })
    },

    archiveListing: async (_p: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const listing = await prisma.listing.findUnique({ where: { id: args.id } })
      if (!listing) notFound("找不到物件")
      if (!isOwnerOrAdmin(user.id, user.role, listing.ownerId)) forbidden("只能下架自己的物件")
      return prisma.listing.update({
        where: { id: args.id },
        data: { status: ListingStatus.ARCHIVED },
        include: { images: true, owner: true },
      })
    },

    deleteListing: async (_p: unknown, args: { id: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const listing = await prisma.listing.findUnique({ where: { id: args.id } })
      if (!listing) notFound("找不到物件")
      if (!isOwnerOrAdmin(user.id, user.role, listing.ownerId)) forbidden("只能刪除自己的物件")
      await prisma.listing.delete({ where: { id: args.id } })
      return true
    },

    reviewListing: async (_p: unknown, args: { id: string; approve: boolean; note?: string }, ctx: GraphQLContext) => {
      const admin = requireRole(ctx, [UserRole.ADMIN])
      const listing = await prisma.listing.findUnique({ where: { id: args.id } })
      if (!listing) notFound("找不到物件")
      if (listing.status !== ListingStatus.PENDING) badInput("此物件不在待審核狀態")

      return prisma.listing.update({
        where: { id: args.id },
        data: {
          status: args.approve ? ListingStatus.ACTIVE : ListingStatus.REJECTED,
          reviewerId: admin.id,
          reviewNote: args.note ?? null,
          reviewedAt: new Date(),
          publishedAt: args.approve ? new Date() : null,
        },
        include: { images: true, owner: true },
      })
    },

    toggleFavorite: async (_p: unknown, args: { listingId: string }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const existing = await prisma.favorite.findUnique({
        where: { userId_listingId: { userId: user.id, listingId: args.listingId } },
      })
      if (existing) {
        await prisma.favorite.delete({ where: { id: existing.id } })
        return false
      }
      await prisma.favorite.create({ data: { userId: user.id, listingId: args.listingId } })
      return true
    },

    createInquiry: async (
      _p: unknown,
      args: { input: { listingId: string; message: string; contactName: string; contactPhone?: string; contactEmail?: string } },
      ctx: GraphQLContext,
    ) => {
      const user = requireAuth(ctx)
      const input = args.input
      if (input.message.trim().length < 5) badInput("訊息至少 5 字")

      const listing = await prisma.listing.findUnique({ where: { id: input.listingId } })
      if (!listing || listing.status !== ListingStatus.ACTIVE) notFound("物件不存在或未上架")
      if (listing.ownerId === user.id) badInput("無法對自己的物件發送洽詢")

      return prisma.inquiry.create({
        data: {
          listingId: input.listingId,
          fromUserId: user.id,
          toUserId: listing.ownerId,
          message: input.message,
          contactName: input.contactName,
          contactPhone: input.contactPhone,
          contactEmail: input.contactEmail,
        },
        include: { listing: true, fromUser: true },
      })
    },

    updateInquiryStatus: async (_p: unknown, args: { id: string; status: InquiryStatus }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const inquiry = await prisma.inquiry.findUnique({ where: { id: args.id } })
      if (!inquiry) notFound("找不到洽詢")
      if (inquiry.toUserId !== user.id && user.role !== UserRole.ADMIN) forbidden("只能處理自己收到的洽詢")
      return prisma.inquiry.update({
        where: { id: args.id },
        data: { status: args.status },
        include: { listing: true, fromUser: true },
      })
    },

    createReport: async (_p: unknown, args: { input: { listingId: string; reason: string; detail?: string } }, ctx: GraphQLContext) => {
      const user = requireAuth(ctx)
      const listing = await prisma.listing.findUnique({ where: { id: args.input.listingId } })
      if (!listing) notFound("找不到物件")
      return prisma.report.create({
        data: {
          listingId: args.input.listingId,
          reporterId: user.id,
          reason: args.input.reason,
          detail: args.input.detail,
        },
        include: { listing: true, reporter: true },
      })
    },

    resolveReport: async (_p: unknown, args: { id: string; status: ReportStatus; note?: string }, ctx: GraphQLContext) => {
      requireRole(ctx, [UserRole.ADMIN])
      const report = await prisma.report.findUnique({ where: { id: args.id } })
      if (!report) notFound("找不到檢舉")
      return prisma.report.update({
        where: { id: args.id },
        data: { status: args.status, handledNote: args.note ?? null },
        include: { listing: true, reporter: true },
      })
    },
  },
}
