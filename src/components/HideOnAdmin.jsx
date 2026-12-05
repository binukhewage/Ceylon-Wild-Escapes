"use client";
import { usePathname } from "next/navigation";

// Hides public-site chrome (navbar, footer) inside the /admin area.
export default function HideOnAdmin({ children }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return children;
}
