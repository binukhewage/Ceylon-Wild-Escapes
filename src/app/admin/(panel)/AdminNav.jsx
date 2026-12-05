"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Images, MapPin, Route, Menu, X, LogOut, ExternalLink } from "lucide-react";
import logo from "../../../../public/images/cwc.png";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/destinations", label: "Destinations", icon: MapPin },
  { href: "/admin/tours", label: "Tours", icon: Route },
];

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3 min-w-0">
      <Image src={logo} alt="Ceylon Wild Escapes" width={44} height={44} className="w-11 h-11 shrink-0" priority />
      <div className="min-w-0 leading-tight">
        <p className="text-sm font-semibold text-white truncate">Ceylon Wild Escapes</p>
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#8fb39b]">Admin</p>
      </div>
    </Link>
  );
}

function NavLinks({ onNavigate }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500">Content</p>
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
              active
                ? "bg-[#4a7c59]/15 text-white ring-1 ring-inset ring-[#4a7c59]/30"
                : "text-neutral-400 hover:bg-white/[0.04] hover:text-white"
            }`}
          >
            <Icon className={`w-[18px] h-[18px] ${active ? "text-[#8fb39b]" : "text-neutral-500 group-hover:text-neutral-300"}`} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function UserBox({ email, logoutAction }) {
  const initial = (email || "?").trim().charAt(0).toUpperCase();
  return (
    <div className="space-y-1 border-t border-white/[0.07] pt-4">
      <a
        href="/"
        target="_blank"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-neutral-400 hover:bg-white/[0.04] hover:text-white"
      >
        <ExternalLink className="w-[18px] h-[18px] text-neutral-500" /> View website
      </a>
      <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
        <span className="w-8 h-8 shrink-0 rounded-full bg-[#4a7c59]/20 text-[#8fb39b] text-sm font-semibold flex items-center justify-center">
          {initial}
        </span>
        <p className="text-xs text-neutral-400 truncate flex-1 min-w-0">{email}</p>
        <form action={logoutAction}>
          <button
            title="Sign out"
            aria-label="Sign out"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-neutral-500 hover:bg-white/[0.06] hover:text-white"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminShell({ email, logoutAction, children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [open]);

  const sidebar = (
    <div className="flex h-full flex-col gap-8 p-5">
      <Brand />
      <NavLinks onNavigate={() => setOpen(false)} />
      <div className="mt-auto">
        <UserBox email={email} logoutAction={logoutAction} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0c0b]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 border-r border-white/[0.07] bg-[#0d100e]">{sidebar}</aside>

      {/* Mobile / tablet top bar */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0d100e]/95 backdrop-blur px-4 h-16">
        <Brand />
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-neutral-300 hover:bg-white/[0.06]"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      <div className={`lg:hidden fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-black/70 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-[min(18rem,85vw)] bg-[#0d100e] border-r border-white/[0.07] transition-transform duration-200 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="absolute top-5 right-4 w-9 h-9 inline-flex items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.06]"
          >
            <X className="w-5 h-5" />
          </button>
          {sidebar}
        </aside>
      </div>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-10 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
