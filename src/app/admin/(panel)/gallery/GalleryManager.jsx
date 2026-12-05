"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Trash2, Upload, EyeOff, ImagePlus, Tag, Plus } from "lucide-react";
import {
  addGalleryImages,
  updateGalleryImage,
  deleteGalleryImage,
  reorderGallery,
  saveCategory,
  deleteCategory,
  reorderCategories,
} from "../../actions";
import { Badge, Button, Card, Field, IconBtn, PageHeader, Select, TextInput, Toggle, move, uploadFiles } from "../../_components/ui";

export default function GalleryManager({ initialImages, categories }) {
  const router = useRouter();
  const [images, setImages] = useState(initialImages);
  const [filter, setFilter] = useState("all");
  const [upCategory, setUpCategory] = useState(categories[0]?.slug || "other");
  const [upType, setUpType] = useState("color");
  const [upTitle, setUpTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState(null);
  const [, startTransition] = useTransition();
  const fileRef = useRef(null);

  useEffect(() => setImages(initialImages), [initialImages]);

  const catLabel = Object.fromEntries(categories.map((c) => [c.slug, c.label]));
  const visible = filter === "all" ? images : images.filter((i) => i.category === filter);
  const hiddenCount = images.filter((i) => !i.published).length;

  async function handleFiles(files) {
    if (!files.length) return;
    setBusy(true);
    setMessage({ tone: "info", text: `Uploading ${files.length} photo${files.length > 1 ? "s" : ""}…` });
    const { urls, errors } = await uploadFiles(files);
    if (urls.length) await addGalleryImages(urls, { category: upCategory, type: upType, title: upTitle });
    setBusy(false);
    setMessage(
      errors?.length
        ? { tone: "error", text: `${urls.length ? `Added ${urls.length}. ` : ""}Problems: ${errors.join(" · ")}` }
        : { tone: "ok", text: `Added ${urls.length} photo${urls.length > 1 ? "s" : ""} to ${catLabel[upCategory] || upCategory}.` }
    );
    router.refresh();
  }

  function patch(id, fields) {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, ...fields } : img)));
  }

  function save(img) {
    startTransition(() => updateGalleryImage(img.id, img));
  }

  function change(img, fields) {
    const next = { ...img, ...fields };
    patch(img.id, fields);
    save(next);
  }

  function moveImage(id, dir) {
    const idx = images.findIndex((i) => i.id === id);
    // Jump past neighbours that are hidden by the current filter.
    let target = idx + dir;
    while (target >= 0 && target < images.length && filter !== "all" && images[target].category !== filter) target += dir;
    if (target < 0 || target >= images.length) return;
    const next = move(images, idx, target);
    setImages(next);
    startTransition(() => reorderGallery(next.map((i) => i.id)));
  }

  async function remove(img) {
    if (!confirm(`Delete this photo${img.title ? ` (“${img.title}”)` : ""}? This cannot be undone.`)) return;
    setImages((prev) => prev.filter((i) => i.id !== img.id));
    await deleteGalleryImage(img.id);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Content"
        title="Gallery"
        description="Photos on the gallery page. New uploads appear first; use the arrows to change the order."
        actions={
          <div className="flex gap-2">
            <Badge tone="green">{images.length} photos</Badge>
            {hiddenCount > 0 && <Badge tone="amber">{hiddenCount} hidden</Badge>}
          </div>
        }
      />

      <Card title="Add photos" description="Choose a category first, then drop your photos in. They're resized and optimised automatically.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Category">
            <Select value={upCategory} onChange={(e) => setUpCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Style">
            <Select value={upType} onChange={(e) => setUpType(e.target.value)}>
              <option value="color">Colour</option>
              <option value="bnw">Black &amp; white (Monochrome)</option>
            </Select>
          </Field>
          <Field label="Title (optional)">
            <TextInput value={upTitle} onChange={(e) => setUpTitle(e.target.value)} placeholder="e.g. Shadow Stalker" />
          </Field>
        </div>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (!busy) handleFiles([...e.dataTransfer.files]);
          }}
          className={`rounded-xl border-2 border-dashed px-4 py-10 text-center transition ${
            dragging ? "border-[#4a7c59] bg-[#4a7c59]/10" : "border-white/10 bg-[#0d100e]"
          }`}
        >
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#4a7c59]/15 text-[#8fb39b]">
            <ImagePlus className="h-6 w-6" />
          </span>
          <p className="mt-3 text-sm text-neutral-300">
            <span className="hidden sm:inline">Drag photos here, or </span>
            <button type="button" className="font-medium text-[#8fb39b] hover:underline disabled:opacity-50" disabled={busy} onClick={() => fileRef.current?.click()}>
              browse your files
            </button>
          </p>
          <p className="mt-1 text-xs text-neutral-500">JPG, PNG, WebP or HEIC · up to 25 MB each</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              const files = [...e.target.files];
              e.target.value = "";
              handleFiles(files);
            }}
          />
          <Button className="mt-4" disabled={busy} onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> {busy ? "Uploading…" : "Choose photos"}
          </Button>
        </div>
        {message && (
          <p className={`text-sm ${message.tone === "error" ? "text-red-400" : message.tone === "ok" ? "text-[#8fb39b]" : "text-neutral-300"}`}>{message.text}</p>
        )}
      </Card>

      <Card
        title={`Photos${filter !== "all" ? ` · ${catLabel[filter] || filter}` : ""}`}
        description="Changes save automatically."
        actions={
          <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="sm:!w-52">
            <option value="all">All categories ({images.length})</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label} ({images.filter((i) => i.category === c.slug).length})
              </option>
            ))}
          </Select>
        }
      >
        {visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-500">No photos in this category yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((img, i) => (
              <article key={img.id} className="flex flex-col rounded-xl border border-white/[0.08] bg-[#0d100e] overflow-hidden">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.src} alt={img.title} className={`w-full aspect-[4/3] object-cover ${img.published ? "" : "opacity-40 grayscale"}`} loading="lazy" />
                  {!img.published && (
                    <span className="absolute top-2 left-2">
                      <Badge tone="amber">
                        <EyeOff className="h-3 w-3" /> Hidden
                      </Badge>
                    </span>
                  )}
                  {img.type === "bnw" && (
                    <span className="absolute top-2 right-2">
                      <Badge>B&amp;W</Badge>
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2.5 p-3">
                  <TextInput value={img.title} placeholder="Title" onChange={(e) => patch(img.id, { title: e.target.value })} onBlur={() => save(img)} className="!py-2" />
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <Select value={img.category} onChange={(e) => change(img, { category: e.target.value })} className="!py-2">
                      {!catLabel[img.category] && <option value={img.category}>{img.category}</option>}
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.label}
                        </option>
                      ))}
                    </Select>
                    <Select value={img.type} onChange={(e) => change(img, { type: e.target.value })} className="!py-2 !w-[6.5rem]">
                      <option value="color">Colour</option>
                      <option value="bnw">B&amp;W</option>
                    </Select>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <Toggle checked={img.published} onChange={(v) => change(img, { published: v })} label={<span className="text-xs">Visible</span>} />
                    <div className="flex">
                      <IconBtn title="Move earlier" disabled={i === 0} onClick={() => moveImage(img.id, -1)}>
                        <ArrowLeft className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn title="Move later" disabled={i === visible.length - 1} onClick={() => moveImage(img.id, 1)}>
                        <ArrowRight className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn title="Delete photo" tone="danger" onClick={() => remove(img)}>
                        <Trash2 className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      <CategoryManager categories={categories} images={images} />
    </div>
  );
}

function CategoryManager({ categories, images }) {
  const router = useRouter();
  const [cats, setCats] = useState(categories);
  const [newLabel, setNewLabel] = useState("");
  const [error, setError] = useState("");

  useEffect(() => setCats(categories), [categories]);

  async function run(promise) {
    setError("");
    const res = await promise;
    if (res?.error) setError(res.error);
    router.refresh();
  }

  function shift(i, dir) {
    const next = move(cats, i, i + dir);
    setCats(next);
    run(reorderCategories(next.map((x) => x.id)));
  }

  return (
    <Card
      title="Categories"
      description="These are the filter buttons on the gallery page. “All Archives” and “Monochrome” are added automatically."
    >
      <ul className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.08]">
        {cats.map((c, i) => {
          const count = images.filter((im) => im.category === c.slug).length;
          return (
            <li key={c.id} className="flex items-center gap-2 p-2 sm:p-2.5">
              <Tag className="hidden sm:block h-4 w-4 shrink-0 text-neutral-600 ml-1" />
              <TextInput
                value={c.label}
                onChange={(e) => setCats(cats.map((x) => (x.id === c.id ? { ...x, label: e.target.value } : x)))}
                onBlur={() => run(saveCategory({ id: c.id, label: c.label }))}
                className="!py-2"
              />
              <span className="w-16 shrink-0 text-right text-xs tabular-nums text-neutral-500">
                {count} photo{count === 1 ? "" : "s"}
              </span>
              <div className="flex shrink-0">
                <IconBtn title="Move up" disabled={i === 0} onClick={() => shift(i, -1)}>
                  <ArrowUp className="h-4 w-4" />
                </IconBtn>
                <IconBtn title="Move down" disabled={i === cats.length - 1} onClick={() => shift(i, 1)}>
                  <ArrowDown className="h-4 w-4" />
                </IconBtn>
                <IconBtn title="Delete category" tone="danger" onClick={() => confirm(`Delete category “${c.label}”?`) && run(deleteCategory(c.id))}>
                  <Trash2 className="h-4 w-4" />
                </IconBtn>
              </div>
            </li>
          );
        })}
      </ul>
      <form
        className="flex flex-col sm:flex-row gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!newLabel.trim()) return;
          await run(saveCategory({ label: newLabel }));
          setNewLabel("");
        }}
      >
        <TextInput value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="New category name, e.g. Butterflies" />
        <Button type="submit" disabled={!newLabel.trim()}>
          <Plus className="h-4 w-4" /> Add category
        </Button>
      </form>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </Card>
  );
}
