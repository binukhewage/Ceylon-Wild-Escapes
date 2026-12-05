import Link from "next/link";
import { Images, MapPin, Route, ArrowRight, Upload, Plus, ExternalLink, Clock } from "lucide-react";
import { admin } from "@/lib/content";

function greeting() {
  // Sri Lanka time, so the greeting matches the client's day.
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Colombo" }).format(new Date()));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function timeAgo(date) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  const units = [
    [31536000, "year"],
    [2592000, "month"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  for (const [secs, name] of units) {
    const n = Math.floor(s / secs);
    if (n >= 1) return `${n} ${name}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

export default async function Dashboard() {
  const [gallery, destinations, tours, recent] = await Promise.all([
    admin.gallery(),
    admin.destinations(),
    admin.tours(),
    admin.recent(5),
  ]);
  const name = process.env.ADMIN_NAME || "Roshan";
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  }).format(new Date());

  const stats = [
    { href: "/admin/gallery", label: "Gallery photos", items: gallery, icon: Images, text: "Upload, organise and reorder photos" },
    { href: "/admin/destinations", label: "Destinations", items: destinations, icon: MapPin, text: "National parks and places" },
    { href: "/admin/tours", label: "Tours", items: tours, icon: Route, text: "Tours and day-by-day itineraries" },
  ];

  const actions = [
    { href: "/admin/gallery", label: "Upload photos", icon: Upload },
    { href: "/admin/destinations/new", label: "Add destination", icon: Plus },
    { href: "/admin/tours/new", label: "Add tour", icon: Plus },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111513] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#4a7c59]/20 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8fb39b]">{today}</p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-white">Welcome Back, {name}</h1>
          <p className="mt-2 text-sm text-neutral-400 max-w-xl">
            {greeting()}. Here&apos;s what&apos;s on the Ceylon Wild Escapes website. Changes you save appear on the site straight away.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {actions.map(({ href, label, icon: Icon }, i) => (
              <Link
                key={label}
                href={href}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  i === 0
                    ? "bg-[#4a7c59] text-white hover:bg-[#5d8c6d]"
                    : "border border-white/10 bg-white/[0.04] text-neutral-100 hover:bg-white/[0.08]"
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </Link>
            ))}
            <a
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-neutral-300 hover:bg-white/[0.06]"
            >
              <ExternalLink className="h-4 w-4" /> View website
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ href, label, items, icon: Icon, text }) => {
          const hidden = items.filter((i) => !i.published).length;
          return (
            <Link
              key={href}
              href={href}
              className="group rounded-xl border border-white/[0.07] bg-[#111513] p-4 sm:p-5 transition hover:border-[#4a7c59]/50 hover:bg-[#131916]"
            >
              <div className="flex items-center gap-4 sm:items-start sm:justify-between">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4a7c59]/15 text-[#8fb39b] ring-1 ring-inset ring-[#4a7c59]/25">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1 sm:hidden">
                  <p className="text-sm font-medium text-neutral-200">{label}</p>
                  <p className="text-xs text-neutral-500 truncate">
                    {text}
                    {hidden > 0 && <span className="text-amber-300/80"> · {hidden} hidden</span>}
                  </p>
                </div>
                <p className="text-2xl font-semibold tracking-tight text-white tabular-nums sm:hidden">{items.length}</p>
                <ArrowRight className="hidden sm:block h-4 w-4 text-neutral-600 transition group-hover:translate-x-0.5 group-hover:text-[#8fb39b]" />
              </div>
              <div className="hidden sm:block">
                <p className="mt-5 text-3xl font-semibold tracking-tight text-white tabular-nums">{items.length}</p>
                <p className="mt-1 text-sm font-medium text-neutral-200">{label}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {text}
                  {hidden > 0 && <span className="text-amber-300/80"> · {hidden} hidden</span>}
                </p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Recently updated */}
      <section className="rounded-xl border border-white/[0.07] bg-[#111513]">
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-5 py-4">
          <Clock className="h-4 w-4 text-neutral-500" />
          <h2 className="text-[15px] font-semibold text-white">Recently updated</h2>
        </div>
        <ul className="divide-y divide-white/[0.06]">
          {recent.map((r) => (
            <li key={`${r.kind}-${r.id}`}>
              <Link
                href={`/admin/${r.kind === "tour" ? "tours" : "destinations"}/${r.id}`}
                className="flex items-center gap-4 px-5 py-3 transition hover:bg-white/[0.03]"
              >
                <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md bg-white/[0.05]">
                  {r.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-100">{r.title}</p>
                  <p className="text-xs text-neutral-500 capitalize">{r.kind}</p>
                </div>
                <span className="shrink-0 text-xs text-neutral-500">{timeAgo(r.updated_at)}</span>
              </Link>
            </li>
          ))}
          {recent.length === 0 && <li className="px-5 py-6 text-sm text-neutral-500">Nothing edited yet.</li>}
        </ul>
      </section>
    </div>
  );
}
