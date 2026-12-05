import { getPublicDestinations } from "@/lib/content";
import DestinationsClient from "./DestinationsClient";

export const dynamic = "force-dynamic";

export default async function DestinationsPage() {
  const destinations = await getPublicDestinations();
  return <DestinationsClient destinations={destinations} />;
}
