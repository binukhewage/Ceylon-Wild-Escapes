import { notFound } from "next/navigation";
import { admin } from "@/lib/content";
import TourForm from "./TourForm";

export default async function EditTour({ params }) {
  const { id } = await params;
  if (id === "new") return <TourForm initial={null} />;
  const item = await admin.tour(Number(id));
  if (!item) notFound();
  return <TourForm initial={item} />;
}
