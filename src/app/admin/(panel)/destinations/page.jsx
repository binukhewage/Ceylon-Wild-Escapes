import { admin } from "@/lib/content";
import ItemList from "../../_components/ItemList";
import { reorderDestinations } from "../../actions";

export default async function DestinationsAdmin() {
  const items = await admin.destinations();
  return (
    <ItemList
      title="Destinations"
      items={items}
      basePath="/admin/destinations"
      publicPath="/destinations"
      nameKey="name"
      imageKey="heroimage"
      subtitleKey="location"
      onReorder={reorderDestinations}
    />
  );
}
