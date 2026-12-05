"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { FaArrowUp, FaArrowDown, FaPlus } from "react-icons/fa";
import { Button, IconBtn, move } from "./ui";

/** Sortable list of destinations or tours. */
export default function ItemList({ title, items, basePath, publicPath, nameKey, imageKey, subtitleKey, onReorder }) {
  const [list, setList] = useState(items);
  const [, startTransition] = useTransition();
  useEffect(() => setList(items), [items]);

  function shift(i, dir) {
    const next = move(list, i, i + dir);
    setList(next);
    startTransition(() => onReorder(next.map((x) => x.id)));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">{title}</h1>
        <Link href={`${basePath}/new`}>
          <Button>
            <FaPlus /> Add new
          </Button>
        </Link>
      </div>
      <div className="rounded-lg border border-neutral-800 divide-y divide-neutral-800 bg-neutral-950">
        {list.map((item, i) => (
          <div key={item.id} className="flex items-center gap-4 p-3">
            <div className="w-24 h-16 shrink-0 rounded overflow-hidden bg-neutral-900">
              {item[imageKey] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item[imageKey]} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <Link href={`${basePath}/${item.id}`} className="font-medium text-white hover:text-emerald-400">
                {item[nameKey] || "Untitled"}
              </Link>
              <p className="text-xs text-neutral-500 truncate">
                {item[subtitleKey]}
                {!item.published && <span className="ml-2 text-amber-400">· Hidden</span>}
              </p>
            </div>
            <a href={`${publicPath}/${item.id}`} target="_blank" className="text-xs text-neutral-400 hover:text-white hidden sm:block">
              View ↗
            </a>
            <div className="flex">
              <IconBtn title="Move up" disabled={i === 0} onClick={() => shift(i, -1)}>
                <FaArrowUp />
              </IconBtn>
              <IconBtn title="Move down" disabled={i === list.length - 1} onClick={() => shift(i, 1)}>
                <FaArrowDown />
              </IconBtn>
            </div>
            <Link href={`${basePath}/${item.id}`}>
              <Button variant="secondary">Edit</Button>
            </Link>
          </div>
        ))}
        {list.length === 0 && <p className="p-6 text-sm text-neutral-400">Nothing here yet.</p>}
      </div>
    </div>
  );
}
