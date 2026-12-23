"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaCalendarAlt } from "react-icons/fa";
import { Montserrat } from "next/font/google";

const montserrat = Montserrat({ subsets: ["latin"], weight: "700" });

// Floating shortcut to the 2027 calendar, shown where chat widgets usually sit.
export default function CalendarButton() {
  const pathname = usePathname();
  if (pathname === "/calendar") return null;

  return (
    <Link
      href="/calendar"
      className={`${montserrat.className} fixed bottom-5 right-5 md:bottom-8 md:right-8 z-40 flex items-center gap-2.5 rounded-full border border-white/20 bg-[#4a7c59] px-5 py-3.5 text-[11px] uppercase tracking-[0.2em] text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] transition-all duration-300 hover:bg-[#5d8c6d] hover:scale-105`}
    >
      <FaCalendarAlt className="text-base" />
      2027 Calendar
    </Link>
  );
}
