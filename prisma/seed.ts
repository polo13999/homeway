import { PrismaClient, UserRole, PropertyType, TransactionType, ListingStatus } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10)

  const admin = await prisma.user.upsert({
    where: { email: "admin@homeway.tw" },
    update: {},
    create: {
      email: "admin@homeway.tw",
      passwordHash,
      name: "系統管理員",
      role: UserRole.ADMIN,
    },
  })

  const owner = await prisma.user.upsert({
    where: { email: "owner@homeway.tw" },
    update: {},
    create: {
      email: "owner@homeway.tw",
      passwordHash,
      name: "王大明",
      phone: "0912345678",
      role: UserRole.OWNER,
    },
  })

  const agent = await prisma.user.upsert({
    where: { email: "agent@homeway.tw" },
    update: {},
    create: {
      email: "agent@homeway.tw",
      passwordHash,
      name: "陳仲介",
      phone: "0922333444",
      role: UserRole.AGENT,
    },
  })

  await prisma.user.upsert({
    where: { email: "user@homeway.tw" },
    update: {},
    create: {
      email: "user@homeway.tw",
      passwordHash,
      name: "李小華",
      role: UserRole.USER,
    },
  })

  const sampleListings = [
    {
      title: "信義區精華地段電梯三房",
      description: "近捷運站,採光佳,格局方正,適合小家庭入住。周邊生活機能完善,學區優良。",
      propertyType: PropertyType.RESIDENTIAL,
      transactionType: TransactionType.SALE,
      price: BigInt(38_800_000),
      areaPing: 32.5,
      city: "台北市",
      district: "信義區",
      rooms: 3,
      bathrooms: 2,
      floor: 8,
      totalFloors: 15,
      ownerId: owner.id,
    },
    {
      title: "中山區一樓金店面出租",
      description: "臨大馬路,人潮車流量大,店面方正無柱,適合餐飲、零售業進駐。",
      propertyType: PropertyType.SHOP,
      transactionType: TransactionType.RENT,
      price: BigInt(120_000),
      areaPing: 45,
      city: "台北市",
      district: "中山區",
      floor: 1,
      totalFloors: 12,
      ownerId: agent.id,
    },
    {
      title: "桃園龜山工業區廠房出售",
      description: "獨棟廠房,含辦公室與倉儲空間,電力充足,大型車輛可直接進出。",
      propertyType: PropertyType.FACTORY,
      transactionType: TransactionType.SALE,
      price: BigInt(88_000_000),
      areaPing: 320,
      city: "桃園市",
      district: "龜山區",
      ownerId: owner.id,
    },
    {
      title: "宜蘭三星鄉優質農地",
      description: "方正農地,臨水源,土地肥沃,適合農業經營或休閒農場開發。",
      propertyType: PropertyType.FARMLAND,
      transactionType: TransactionType.SALE,
      price: BigInt(12_500_000),
      areaPing: 850,
      city: "宜蘭縣",
      district: "三星鄉",
      ownerId: owner.id,
    },
    {
      title: "台中七期商辦整層出租",
      description: "高樓層景觀辦公室,附中央空調與停車位,適合企業總部設立。",
      propertyType: PropertyType.OFFICE,
      transactionType: TransactionType.RENT,
      price: BigInt(180_000),
      areaPing: 120,
      city: "台中市",
      district: "西屯區",
      floor: 18,
      totalFloors: 25,
      ownerId: agent.id,
    },
  ]

  for (const data of sampleListings) {
    const existing = await prisma.listing.findFirst({ where: { title: data.title } })
    if (existing) continue
    await prisma.listing.create({
      data: {
        ...data,
        status: ListingStatus.ACTIVE,
        publishedAt: new Date(),
        reviewerId: admin.id,
        reviewedAt: new Date(),
      },
    })
  }

  console.log("Seed 完成")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
