"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/destinations", label: "Destinations" },
  { href: "/admin/tours", label: "Tours" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex md:flex-col gap-1 text-sm">
      {links.map((l) => {
        const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-md px-3 py-2 ${active ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-white"}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
