import { redirect } from "next/navigation";

export default async function KomisyonDetailRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/komiteler/${encodeURIComponent(slug)}`);
}
