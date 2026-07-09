import gql from "graphql-tag"

export const typeDefs = gql`
  scalar DateTime

  enum UserRole {
    USER
    OWNER
    AGENT
    ADMIN
  }

  enum PropertyType {
    LAND
    RESIDENTIAL
    SHOP
    OFFICE
    FACTORY
    FARMLAND
  }

  enum TransactionType {
    RENT
    SALE
  }

  enum ListingStatus {
    DRAFT
    PENDING
    ACTIVE
    REJECTED
    ARCHIVED
  }

  enum InquiryStatus {
    OPEN
    REPLIED
    CLOSED
  }

  enum ReportStatus {
    PENDING
    REVIEWING
    RESOLVED
    DISMISSED
  }

  enum ListingSort {
    NEWEST
    PRICE_ASC
    PRICE_DESC
  }

  type User {
    id: ID!
    email: String!
    name: String!
    phone: String
    role: UserRole!
    isActive: Boolean!
    createdAt: DateTime!
  }

  type ListingImage {
    id: ID!
    url: String!
    alt: String
    sortOrder: Int!
  }

  type Listing {
    id: ID!
    title: String!
    description: String!
    propertyType: PropertyType!
    transactionType: TransactionType!
    status: ListingStatus!
    price: String!
    areaPing: Float
    city: String!
    district: String!
    address: String
    latitude: Float
    longitude: Float
    rooms: Int
    bathrooms: Int
    floor: Int
    totalFloors: Int
    viewCount: Int!
    owner: User!
    images: [ListingImage!]!
    isFavorited: Boolean!
    reviewNote: String
    publishedAt: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type ListingConnection {
    items: [Listing!]!
    total: Int!
    hasMore: Boolean!
  }

  type Inquiry {
    id: ID!
    listing: Listing!
    fromUser: User!
    message: String!
    contactName: String!
    contactPhone: String
    contactEmail: String
    status: InquiryStatus!
    createdAt: DateTime!
  }

  type Report {
    id: ID!
    listing: Listing!
    reporter: User!
    reason: String!
    detail: String
    status: ReportStatus!
    handledNote: String
    createdAt: DateTime!
  }

  type AuthPayload {
    user: User!
  }

  input ListingFilter {
    keyword: String
    propertyType: PropertyType
    transactionType: TransactionType
    city: String
    district: String
    minPrice: String
    maxPrice: String
    minPing: Float
    maxPing: Float
  }

  input ListingInput {
    title: String!
    description: String!
    propertyType: PropertyType!
    transactionType: TransactionType!
    price: String!
    areaPing: Float
    city: String!
    district: String!
    address: String
    rooms: Int
    bathrooms: Int
    floor: Int
    totalFloors: Int
  }

  input RegisterInput {
    email: String!
    password: String!
    name: String!
    phone: String
    role: UserRole
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input InquiryInput {
    listingId: ID!
    message: String!
    contactName: String!
    contactPhone: String
    contactEmail: String
  }

  input ReportInput {
    listingId: ID!
    reason: String!
    detail: String
  }

  type Query {
    me: User
    listings(
      filter: ListingFilter
      sort: ListingSort = NEWEST
      limit: Int = 12
      offset: Int = 0
    ): ListingConnection!
    listing(id: ID!): Listing
    myListings: [Listing!]!
    favorites: [Listing!]!
    receivedInquiries: [Inquiry!]!
    # 管理員: 待審核物件
    pendingListings: [Listing!]!
    # 管理員: 檢舉列表
    reports(status: ReportStatus): [Report!]!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    logout: Boolean!

    createListing(input: ListingInput!): Listing!
    updateListing(id: ID!, input: ListingInput!): Listing!
    submitListing(id: ID!): Listing!
    archiveListing(id: ID!): Listing!
    deleteListing(id: ID!): Boolean!

    # 管理員審核: approve=true 上架, false 退件
    reviewListing(id: ID!, approve: Boolean!, note: String): Listing!

    toggleFavorite(listingId: ID!): Boolean!

    createInquiry(input: InquiryInput!): Inquiry!
    updateInquiryStatus(id: ID!, status: InquiryStatus!): Inquiry!

    createReport(input: ReportInput!): Report!
    resolveReport(id: ID!, status: ReportStatus!, note: String): Report!
  }
`
