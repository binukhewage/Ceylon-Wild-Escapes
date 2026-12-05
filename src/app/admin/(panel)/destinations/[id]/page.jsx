import { notFound } from "next/navigation";
import { admin } from "@/lib/content";
import DestinationForm from "./DestinationForm";

export default async function EditDestination({ params }) {
  const { id } = await params;
  if (id === "new") return <DestinationForm initial={null} />;
  const item = await admin.destination(Number(id));
  if (!item) notFound();
  return <DestinationForm initial={item} />;
}
