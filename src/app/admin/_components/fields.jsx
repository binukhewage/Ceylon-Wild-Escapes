"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, X, Plus, Upload, ImagePlus, Check, ImageOff } from "lucide-react";
import { getMediaLibrary } from "../actions";
import { Button, IconBtn, TextInput, TextArea, move, uploadFiles } from "./ui";

// ---------- Media picker (modal) ----------

export function MediaPicker({ open, onClose, onPick, multiple = false }) {
  const [items, setItems] = useState(null);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setSelected([]);
    setError("");
    getMediaLibrary().then(setItems).catch(() => setItems([]));
    const onKey = (e) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  async function onUpload(e) {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    const { urls, errors } = await uploadFiles(files);
    setBusy(false);
    if (errors?.length) setError(errors.join(" · "));
    setItems((prev) => [...urls, ...(prev || [])]);
    setSelected((prev) => (multiple ? [...urls, ...prev] : urls.slice(0, 1)));
  }

  function toggle(url) {
    if (!multiple) return setSelected([url]);
    setSelected((prev) => (prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]));
  }

  return (
    <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-stretch sm:items-center justify-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="bg-[#111513] sm:border border-white/10 sm:rounded-2xl w-full max-w-5xl sm:max-h-[85vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/[0.07]">
          <div>
            <h3 className="font-semibold text-white">Image library</h3>
            <p className="text-xs text-neutral-500">{multiple ? "Select one or more images" : "Select an image"}</p>
          </div>
          <div className="flex items-center gap-2">
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onUpload} />
            <Button variant="secondary" disabled={busy} onClick={() => fileRef.current?.click()}>
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">{busy ? "Uploading…" : "Upload new"}</span>
            </Button>
            <IconBtn title="Close" onClick={onClose}>
              <X className="w-5 h-5" />
            </IconBtn>
          </div>
        </div>
        {error && <p className="px-4 sm:px-6 pt-3 text-sm text-red-400">{error}</p>}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {items === null ? (
            <p className="text-neutral-500 text-sm">Loading…</p>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <ImagePlus className="w-10 h-10 mx-auto text-neutral-600" />
              <p className="mt-3 text-sm text-neutral-400">No uploaded images yet.</p>
              <Button className="mt-4" onClick={() => fileRef.current?.click()}>
                <Upload className="w-4 h-4" /> Upload images
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3">
              {items.map((url) => {
                const on = selected.includes(url);
                return (
                  <button
                    key={url}
                    type="button"
                    onClick={() => toggle(url)}
                    className={`relative aspect-square rounded-lg overflow-hidden ring-2 transition ${on ? "ring-[#4a7c59]" : "ring-transparent hover:ring-white/20"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="w-full h-full object-cover" loading="lazy" />
                    {on && (
                      <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#4a7c59] text-white flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="px-4 sm:px-6 py-4 border-t border-white/[0.07] flex items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!selected.length}
            onClick={() => {
              onPick(multiple ? selected : selected[0]);
              onClose();
            }}
          >
            Use {selected.length > 1 ? `${selected.length} images` : "image"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------- Single image ----------

export function ImageField({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:items-start">
      <div className="w-full sm:w-40 aspect-video shrink-0 rounded-lg bg-[#0d100e] border border-white/10 overflow-hidden">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-xs text-neutral-600">
            <ImageOff className="w-5 h-5" /> No image
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            <ImagePlus className="w-4 h-4" /> {value ? "Change image" : "Choose or upload"}
          </Button>
          {value && (
            <Button variant="ghost" onClick={() => onChange("")}>
              Remove
            </Button>
          )}
        </div>
        <TextInput value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or /media/…" className="text-xs !py-2 text-neutral-400" />
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={onChange} />
    </div>
  );
}

// ---------- Many images ----------

export function ImageListField({ value = [], onChange }) {
  const [open, setOpen] = useState(false);
  const list = Array.isArray(value) ? value : [];
  return (
    <div>
      {list.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {list.map((src, i) => (
            <div key={`${src}-${i}`} className="group rounded-lg border border-white/[0.08] bg-[#0d100e] overflow-hidden">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="w-full aspect-[4/3] object-cover" loading="lazy" />
                <span className="absolute top-1.5 left-1.5 min-w-6 h-6 px-1.5 rounded-md bg-black/70 text-[11px] font-medium text-white flex items-center justify-center tabular-nums">
                  {i + 1}
                </span>
              </div>
              <div className="flex justify-end items-center px-1 py-0.5">
                <IconBtn title="Move earlier" disabled={i === 0} onClick={() => onChange(move(list, i, i - 1))}>
                  <ArrowLeft className="w-4 h-4" />
                </IconBtn>
                <IconBtn title="Move later" disabled={i === list.length - 1} onClick={() => onChange(move(list, i, i + 1))}>
                  <ArrowRight className="w-4 h-4" />
                </IconBtn>
                <IconBtn title="Remove" tone="danger" onClick={() => onChange(list.filter((_, j) => j !== i))}>
                  <X className="w-4 h-4" />
                </IconBtn>
              </div>
            </div>
          ))}
        </div>
      )}
      <Button variant="secondary" className={list.length ? "mt-3" : ""} onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" /> Add images
      </Button>
      <MediaPicker multiple open={open} onClose={() => setOpen(false)} onPick={(urls) => onChange([...list, ...urls])} />
    </div>
  );
}

// ---------- List of text items ----------

export function StringListField({ value = [], onChange, multiline = false, placeholder = "", addLabel = "Add item" }) {
  const list = Array.isArray(value) ? value : value ? [String(value)] : [];
  const Input = multiline ? TextArea : TextInput;
  return (
    <div className="space-y-2">
      {list.map((item, i) => (
        <div key={i} className="flex gap-2 items-start">
          <span className="hidden sm:flex w-6 shrink-0 pt-2.5 justify-end text-xs tabular-nums text-neutral-600">{i + 1}.</span>
          <Input
            rows={multiline ? 3 : undefined}
            value={item}
            placeholder={placeholder}
            onChange={(e) => onChange(list.map((v, j) => (j === i ? e.target.value : v)))}
          />
          <div className={`flex shrink-0 ${multiline ? "flex-col sm:flex-row" : ""} pt-0.5`}>
            <IconBtn title="Move up" disabled={i === 0} onClick={() => onChange(move(list, i, i - 1))}>
              <ArrowUp className="w-4 h-4" />
            </IconBtn>
            <IconBtn title="Move down" disabled={i === list.length - 1} onClick={() => onChange(move(list, i, i + 1))}>
              <ArrowDown className="w-4 h-4" />
            </IconBtn>
            <IconBtn title="Remove" tone="danger" onClick={() => onChange(list.filter((_, j) => j !== i))}>
              <X className="w-4 h-4" />
            </IconBtn>
          </div>
        </div>
      ))}
      <Button variant="secondary" size="sm" onClick={() => onChange([...list, ""])}>
        <Plus className="w-3.5 h-3.5" /> {addLabel}
      </Button>
    </div>
  );
}
