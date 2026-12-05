"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Trash2, Check } from "lucide-react";
import { Button, Toggle } from "./ui";

/** Shared header, sticky save bar and unsaved-changes guard for the editors. */
export default function EditorShell({ title, eyebrow, backHref, backLabel = "Back", publicHref, isNew, dirty, onSave, onDelete, published, onPublishedChange, children }) {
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
      setStatus("saved");
      if (isNew && id) router.replace(`${backHref}/${id}`);
      else router.refresh();
    } catch {
      setStatus("error");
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

  const statusText = saving
    ? "Saving…"
    : dirty
    ? "Unsaved changes"
    : status === "saved"
    ? "All changes saved"
    : status === "error"
    ? "Could not save. Please try again."
    : "";

  return (
    <div className="pb-28">
      <div className="mb-6 md:mb-8">
        <div className="flex items-center justify-between gap-3 mb-4">
          <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> {backLabel}
          </Link>
          {!isNew && publicHref && (
            <a href={publicHref} target="_blank" className="inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white">
              View on website <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
        {eyebrow && <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8fb39b] mb-1.5">{eyebrow}</p>}
        <h1 className="text-2xl md:text-[28px] font-semibold tracking-tight text-white break-words">{title}</h1>
      </div>

      <div className="space-y-6">{children}</div>

      <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 border-t border-white/[0.08] bg-[#0d100e]/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Toggle checked={published} onChange={onPublishedChange} label="Show on website" />
          {statusText && (
          <span
            className={`order-last sm:order-none basis-full sm:basis-auto text-xs sm:text-sm inline-flex items-center gap-1.5 ${
              status === "error" ? "text-red-400" : dirty ? "text-amber-300/90" : "text-neutral-400"
            }`}
          >
            {status === "saved" && !dirty && !saving && <Check className="w-4 h-4 text-[#8fb39b]" />}
            {statusText}
          </span>
          )}
          <div className="ml-auto flex gap-2">
            {!isNew && (
              <Button variant="danger" onClick={remove}>
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Delete</span>
              </Button>
            )}
            <Button onClick={save} disabled={saving}>
              {saving ? "Saving…" : isNew ? "Create" : "Save changes"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
