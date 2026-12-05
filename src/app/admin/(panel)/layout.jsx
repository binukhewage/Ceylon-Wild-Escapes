import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";
import AdminNav from "./AdminNav";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }) {
  const session = await requireAdmin();
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-neutral-800 bg-neutral-950 p-4 flex md:flex-col gap-4 md:gap-6 items-center md:items-stretch">
        <Link href="/admin" className="font-semibold text-white">
          CWE Admin
        </Link>
        <AdminNav />
        <div className="md:mt-auto ml-auto md:ml-0 text-xs text-neutral-500 space-y-2">
          <p className="hidden md:block truncate">{session.email}</p>
          <div className="flex md:flex-col gap-2">
            <a href="/" target="_blank" className="hover:text-white">
              View website ↗
            </a>
            <form action={logout}>
              <button className="hover:text-white">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8 max-w-6xl">{children}</main>
    </div>
  );
}
