"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "./ui";

/** Shared save / delete bar and unsaved-changes guard for the editors. */
export default function EditorShell({ title, backHref, publicHref, isNew, dirty, onSave, onDelete, published, onPublishedChange, children }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const handler = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  async function save() {
    setSaving(true);
    setStatus("");
    try {
      const id = await onSave();
      setStatus("Saved ✓");
      if (isNew && id) router.replace(`${backHref}/${id}`);
      else router.refresh();
    } catch (e) {
      setStatus("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this permanently? It will disappear from the website. This cannot be undone.")) return;
    await onDelete();
    router.replace(backHref);
    router.refresh();
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-3 text-sm text-neutral-400">
        <Link href={backHref} className="hover:text-white">
          ← Back
        </Link>
        {!isNew && publicHref && (
          <a href={publicHref} target="_blank" className="hover:text-white ml-auto">
            View on website ↗
          </a>
        )}
      </div>
      <h1 className="text-2xl font-semibold text-white">{title}</h1>
      {children}
      <div className="fixed bottom-0 left-0 right-0 md:left-56 border-t border-neutral-800 bg-neutral-950/95 backdrop-blur p-3 flex items-center gap-3 z-40">
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" checked={published} onChange={(e) => onPublishedChange(e.target.checked)} />
          Show on website
        </label>
        <span className="text-sm text-neutral-400">{dirty && !saving ? "Unsaved changes" : status}</span>
        <div className="ml-auto flex gap-2">
          {!isNew && (
            <Button variant="danger" onClick={remove}>
              Delete
            </Button>
          )}
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving…" : isNew ? "Create" : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
