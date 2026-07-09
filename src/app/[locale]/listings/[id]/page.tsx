import { ListingDetail } from "@/components/listing-detail"

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <ListingDetail id={id} />
    </div>
  )
}
