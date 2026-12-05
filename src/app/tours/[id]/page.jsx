import { notFound } from "next/navigation";
import { getTour } from "@/lib/content";
import TourClient from "./TourClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const t = await getTour(id);
  if (!t) return {};
  return {
    title: [t.title, t.subtitle].filter(Boolean).join(" – "),
    description: t.description,
    openGraph: t.heroImage ? { images: [t.heroImage] } : undefined,
  };
}

export default async function TourPage({ params }) {
  const { id } = await params;
  const tour = await getTour(id);
  if (!tour) notFound();
  return <TourClient tour={tour} />;
}
