import { admin } from "@/lib/content";
import ItemList from "../../_components/ItemList";
import { reorderTours } from "../../actions";

export default async function ToursAdmin() {
  const items = await admin.tours();
  return (
    <ItemList
      title="Tours"
      description="Tours and their day-by-day itineraries. Use the arrows to change their order."
      addLabel="Add tour"
      items={items.map((t) => ({ ...t, subtitleLine: [t.type, t.duration, t.price].filter(Boolean).join(" · ") }))}
      basePath="/admin/tours"
      publicPath="/tours"
      nameKey="title"
      imageKey="heroImage"
      subtitleKey="subtitleLine"
      onReorder={reorderTours}
    />
  );
}
