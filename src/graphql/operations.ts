import { gql } from "@apollo/client"

export const LISTING_FIELDS = gql`
  fragment ListingFields on Listing {
    id
    title
    propertyType
    transactionType
    status
    price
    areaPing
    city
    district
    rooms
    bathrooms
    floor
    viewCount
    isFavorited
    images {
      id
      url
      alt
    }
  }
`

export const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      name
      role
    }
  }
`

export const LISTINGS_QUERY = gql`
  ${LISTING_FIELDS}
  query Listings($filter: ListingFilter, $sort: ListingSort, $limit: Int, $offset: Int) {
    listings(filter: $filter, sort: $sort, limit: $limit, offset: $offset) {
      total
      hasMore
      items {
        ...ListingFields
      }
    }
  }
`

export const LISTING_QUERY = gql`
  query Listing($id: ID!) {
    listing(id: $id) {
      id
      title
      description
      propertyType
      transactionType
      status
      price
      areaPing
      city
      district
      address
      rooms
      bathrooms
      floor
      totalFloors
      viewCount
      isFavorited
      publishedAt
      images {
        id
        url
        alt
      }
      owner {
        id
        name
        phone
      }
    }
  }
`

export const MY_LISTINGS_QUERY = gql`
  ${LISTING_FIELDS}
  query MyListings {
    myListings {
      ...ListingFields
      reviewNote
    }
  }
`

export const RECEIVED_INQUIRIES_QUERY = gql`
  query ReceivedInquiries {
    receivedInquiries {
      id
      message
      contactName
      contactPhone
      contactEmail
      status
      createdAt
      listing {
        id
        title
      }
      fromUser {
        name
      }
    }
  }
`

export const PENDING_LISTINGS_QUERY = gql`
  query PendingListings {
    pendingListings {
      id
      title
      propertyType
      transactionType
      price
      city
      district
      description
      owner {
        name
      }
    }
  }
`

export const REPORTS_QUERY = gql`
  query Reports($status: ReportStatus) {
    reports(status: $status) {
      id
      reason
      detail
      status
      createdAt
      listing {
        id
        title
      }
      reporter {
        name
      }
    }
  }
`

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      user {
        id
        name
        role
      }
    }
  }
`

export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      user {
        id
        name
        role
      }
    }
  }
`

export const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout
  }
`

export const CREATE_LISTING_MUTATION = gql`
  mutation CreateListing($input: ListingInput!) {
    createListing(input: $input) {
      id
    }
  }
`

export const SUBMIT_LISTING_MUTATION = gql`
  mutation SubmitListing($id: ID!) {
    submitListing(id: $id) {
      id
      status
    }
  }
`

export const DELETE_LISTING_MUTATION = gql`
  mutation DeleteListing($id: ID!) {
    deleteListing(id: $id)
  }
`

export const ARCHIVE_LISTING_MUTATION = gql`
  mutation ArchiveListing($id: ID!) {
    archiveListing(id: $id) {
      id
      status
    }
  }
`

export const REVIEW_LISTING_MUTATION = gql`
  mutation ReviewListing($id: ID!, $approve: Boolean!, $note: String) {
    reviewListing(id: $id, approve: $approve, note: $note) {
      id
      status
    }
  }
`

export const TOGGLE_FAVORITE_MUTATION = gql`
  mutation ToggleFavorite($listingId: ID!) {
    toggleFavorite(listingId: $listingId)
  }
`

export const CREATE_INQUIRY_MUTATION = gql`
  mutation CreateInquiry($input: InquiryInput!) {
    createInquiry(input: $input) {
      id
    }
  }
`

export const CREATE_REPORT_MUTATION = gql`
  mutation CreateReport($input: ReportInput!) {
    createReport(input: $input) {
      id
    }
  }
`

export const RESOLVE_REPORT_MUTATION = gql`
  mutation ResolveReport($id: ID!, $status: ReportStatus!, $note: String) {
    resolveReport(id: $id, status: $status, note: $note) {
      id
      status
    }
  }
`
