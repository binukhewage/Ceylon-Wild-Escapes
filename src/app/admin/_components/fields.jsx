"use client";
import { useEffect, useRef, useState } from "react";
import { FaArrowUp, FaArrowDown, FaTimes, FaPlus, FaUpload, FaImages } from "react-icons/fa";
import { getMediaLibrary } from "../actions";
import { Button, IconBtn, TextInput, TextArea, move, uploadFiles } from "./ui";

// ---------- Media picker (modal) ----------

export function MediaPicker({ open, onClose, onPick, multiple = false }) {
  const [items, setItems] = useState(null);
  const [selected, setSelected] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setSelected([]);
    setError("");
    getMediaLibrary().then(setItems).catch(() => setItems([]));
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
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-neutral-950 border border-neutral-800 rounded-lg w-full max-w-5xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 gap-3">
          <h3 className="font-semibold text-white">Image library</h3>
          <div className="flex gap-2">
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onUpload} />
            <Button variant="secondary" disabled={busy} onClick={() => fileRef.current?.click()}>
              <FaUpload /> {busy ? "Uploading…" : "Upload new"}
            </Button>
            <IconBtn title="Close" onClick={onClose}>
              <FaTimes />
            </IconBtn>
          </div>
        </div>
        {error && <p className="px-4 pt-3 text-sm text-red-400">{error}</p>}
        <div className="flex-1 overflow-y-auto p-4">
          {items === null ? (
            <p className="text-neutral-400 text-sm">Loading…</p>
          ) : items.length === 0 ? (
            <p className="text-neutral-400 text-sm">No uploaded images yet. Click “Upload new”.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {items.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => toggle(url)}
                  className={`relative aspect-square rounded overflow-hidden border-2 ${
                    selected.includes(url) ? "border-emerald-500" : "border-transparent"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="p-4 border-t border-neutral-800 flex justify-end gap-2">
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
    <div className="flex gap-3 items-start">
      <div className="w-32 h-20 shrink-0 rounded bg-neutral-900 border border-neutral-800 overflow-hidden">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-neutral-600">No image</div>
        )}
      </div>
      <div className="flex-1 space-y-2">
        <TextInput value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or /media/…" />
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setOpen(true)}>
            <FaImages /> Choose / upload
          </Button>
          {value && (
            <Button variant="ghost" onClick={() => onChange("")}>
              Remove
            </Button>
          )}
        </div>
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
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {list.map((src, i) => (
          <div key={`${src}-${i}`} className="rounded border border-neutral-800 bg-neutral-900 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="w-full aspect-video object-cover" />
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] text-neutral-500 truncate px-1">{i + 1}</span>
              <div className="flex">
                <IconBtn title="Move left" disabled={i === 0} onClick={() => onChange(move(list, i, i - 1))}>
                  <FaArrowUp className="-rotate-90" />
                </IconBtn>
                <IconBtn
                  title="Move right"
                  disabled={i === list.length - 1}
                  onClick={() => onChange(move(list, i, i + 1))}
                >
                  <FaArrowDown className="-rotate-90" />
                </IconBtn>
                <IconBtn title="Remove" onClick={() => onChange(list.filter((_, j) => j !== i))}>
                  <FaTimes />
                </IconBtn>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Button variant="secondary" className="mt-3" onClick={() => setOpen(true)}>
        <FaPlus /> Add images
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
          <Input
            rows={multiline ? 3 : undefined}
            value={item}
            placeholder={placeholder}
            onChange={(e) => onChange(list.map((v, j) => (j === i ? e.target.value : v)))}
          />
          <div className="flex shrink-0">
            <IconBtn title="Move up" disabled={i === 0} onClick={() => onChange(move(list, i, i - 1))}>
              <FaArrowUp />
            </IconBtn>
            <IconBtn title="Move down" disabled={i === list.length - 1} onClick={() => onChange(move(list, i, i + 1))}>
              <FaArrowDown />
            </IconBtn>
            <IconBtn title="Remove" onClick={() => onChange(list.filter((_, j) => j !== i))}>
              <FaTimes />
            </IconBtn>
          </div>
        </div>
      ))}
      <Button variant="secondary" onClick={() => onChange([...list, ""])}>
        <FaPlus /> {addLabel}
      </Button>
    </div>
  );
}
