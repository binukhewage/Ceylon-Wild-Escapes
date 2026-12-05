import { notFound } from "next/navigation";
import { getDestination } from "@/lib/content";
import DestinationClient from "./DestinationClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const d = await getDestination(id);
  if (!d) return {};
  return {
    title: d.slug || d.name,
    description: d.description,
    openGraph: d.heroimage ? { images: [d.heroimage] } : undefined,
  };
}

export default async function DestinationPage({ params }) {
  const { id } = await params;
  const destination = await getDestination(id);
  if (!destination) notFound();
  return <DestinationClient destination={destination} />;
}
