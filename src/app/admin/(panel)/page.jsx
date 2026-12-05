import Link from "next/link";
import { admin } from "@/lib/content";

export default async function Dashboard() {
  const [gallery, destinations, tours] = await Promise.all([admin.gallery(), admin.destinations(), admin.tours()]);
  const cards = [
    { href: "/admin/gallery", label: "Gallery photos", count: gallery.length, text: "Upload, edit, reorder and remove gallery photos." },
    { href: "/admin/destinations", label: "Destinations", count: destinations.length, text: "Add and edit national parks and places." },
    { href: "/admin/tours", label: "Tours", count: tours.length, text: "Add and edit tours and their day-by-day itineraries." },
  ];
  return (
    <div>
      <h1 className="text-2xl font-semibold text-white mb-6">Website content</h1>
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="rounded-lg border border-neutral-800 bg-neutral-950 p-5 hover:border-emerald-600 transition">
            <p className="text-3xl font-semibold text-white">{c.count}</p>
            <p className="font-medium mt-1">{c.label}</p>
            <p className="text-sm text-neutral-400 mt-2">{c.text}</p>
          </Link>
        ))}
      </div>
      <p className="text-sm text-neutral-500 mt-8">Changes appear on the website as soon as you save.</p>
    </div>
  );
}
