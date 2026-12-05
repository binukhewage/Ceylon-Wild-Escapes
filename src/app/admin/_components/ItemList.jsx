"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowUp, ArrowDown, Plus, Pencil, ExternalLink, EyeOff } from "lucide-react";
import { Badge, Button, IconBtn, PageHeader, move } from "./ui";

/** Sortable list of destinations or tours. */
export default function ItemList({ title, description, items, basePath, publicPath, nameKey, imageKey, subtitleKey, onReorder, addLabel = "Add new" }) {
  const [list, setList] = useState(items);
  const [, startTransition] = useTransition();
  useEffect(() => setList(items), [items]);

  function shift(i, dir) {
    const next = move(list, i, i + dir);
    setList(next);
    startTransition(() => onReorder(next.map((x) => x.id)));
  }

  return (
    <div>
      <PageHeader
        eyebrow="Content"
        title={title}
        description={description}
        actions={
          <Link href={`${basePath}/new`}>
            <Button>
              <Plus className="w-4 h-4" /> {addLabel}
            </Button>
          </Link>
        }
      />
      <div className="rounded-xl border border-white/[0.07] bg-[#111513] overflow-hidden">
        <div className="hidden sm:flex items-center gap-4 px-4 py-2.5 border-b border-white/[0.07] text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-500">
          <span className="w-8 text-center">#</span>
          <span className="flex-1">Name</span>
          <span className="w-[200px] text-right pr-1">Actions</span>
        </div>
        <ul className="divide-y divide-white/[0.06]">
          {list.map((item, i) => (
            <li key={item.id} className="flex items-center gap-3 sm:gap-4 p-3 sm:px-4 transition hover:bg-white/[0.02]">
              <span className="hidden sm:block w-8 text-center text-xs tabular-nums text-neutral-600">{i + 1}</span>
              <Link href={`${basePath}/${item.id}`} className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                <div className="w-16 h-12 sm:w-20 sm:h-14 shrink-0 rounded-lg overflow-hidden bg-white/[0.05]">
                  {item[imageKey] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item[imageKey]} alt="" className="w-full h-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm sm:text-[15px] text-white truncate">{item[nameKey] || "Untitled"}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {item[subtitleKey] && <span className="text-xs text-neutral-500 truncate">{item[subtitleKey]}</span>}
                    {!item.published && (
                      <Badge tone="amber">
                        <EyeOff className="w-3 h-3" /> Hidden
                      </Badge>
                    )}
                  </div>
                </div>
              </Link>
              <div className="flex items-center gap-0.5 shrink-0">
                <IconBtn title="Move up" disabled={i === 0} onClick={() => shift(i, -1)}>
                  <ArrowUp className="w-4 h-4" />
                </IconBtn>
                <IconBtn title="Move down" disabled={i === list.length - 1} onClick={() => shift(i, 1)}>
                  <ArrowDown className="w-4 h-4" />
                </IconBtn>
                <a
                  href={`${publicPath}/${item.id}`}
                  target="_blank"
                  title="View on website"
                  className="hidden md:inline-flex w-8 h-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.07] hover:text-white"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <Link href={`${basePath}/${item.id}`} className="ml-1">
                  <Button variant="secondary" size="sm">
                    <Pencil className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </Button>
                </Link>
              </div>
            </li>
          ))}
          {list.length === 0 && <li className="p-8 text-center text-sm text-neutral-500">Nothing here yet.</li>}
        </ul>
      </div>
    </div>
  );
}
