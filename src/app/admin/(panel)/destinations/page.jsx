import { admin } from "@/lib/content";
import ItemList from "../../_components/ItemList";
import { reorderDestinations } from "../../actions";

export default async function DestinationsAdmin() {
  const items = await admin.destinations();
  return (
    <ItemList
      title="Destinations"
      description="National parks and places shown on the website. Use the arrows to change their order."
      addLabel="Add destination"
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
