"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FaArrowUp, FaArrowDown, FaTrash, FaUpload, FaEyeSlash } from "react-icons/fa";
import {
  addGalleryImages,
  updateGalleryImage,
  deleteGalleryImage,
  reorderGallery,
  saveCategory,
  deleteCategory,
  reorderCategories,
} from "../../actions";
import { Button, Card, Field, IconBtn, Select, TextInput, move, uploadFiles } from "../../_components/ui";

export default function GalleryManager({ initialImages, categories }) {
  const router = useRouter();
  const [images, setImages] = useState(initialImages);
  const [filter, setFilter] = useState("all");
  const [upCategory, setUpCategory] = useState(categories[0]?.slug || "other");
  const [upType, setUpType] = useState("color");
  const [upTitle, setUpTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [, startTransition] = useTransition();
  const fileRef = useRef(null);

  useEffect(() => setImages(initialImages), [initialImages]);

  const catLabel = Object.fromEntries(categories.map((c) => [c.slug, c.label]));
  const visible = filter === "all" ? images : images.filter((i) => i.category === filter);

  async function handleFiles(files) {
    if (!files.length) return;
    setBusy(true);
    setMessage(`Uploading ${files.length} photo(s)…`);
    const { urls, errors } = await uploadFiles(files);
    if (urls.length) await addGalleryImages(urls, { category: upCategory, type: upType, title: upTitle });
    setBusy(false);
    setMessage(
      [urls.length ? `Added ${urls.length} photo(s).` : "", errors?.length ? `Problems: ${errors.join(" · ")}` : ""]
        .filter(Boolean)
        .join(" ")
    );
    router.refresh();
  }

  function patch(id, fields) {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, ...fields } : img)));
  }

  function save(img) {
    startTransition(() => updateGalleryImage(img.id, img));
  }

  function moveImage(id, dir) {
    const idx = images.findIndex((i) => i.id === id);
    // Move past the neighbour that is visible under the current filter.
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
      <h1 className="text-2xl font-semibold text-white">Gallery</h1>

      <Card title="Add photos">
        <div className="grid gap-4 md:grid-cols-3">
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
              <option value="bnw">Black &amp; white (shows in Monochrome)</option>
            </Select>
          </Field>
          <Field label="Title (optional)">
            <TextInput value={upTitle} onChange={(e) => setUpTitle(e.target.value)} placeholder="e.g. Shadow Stalker" />
          </Field>
        </div>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!busy) handleFiles([...e.dataTransfer.files]);
          }}
          className="rounded-lg border-2 border-dashed border-neutral-700 p-8 text-center"
        >
          <p className="text-neutral-400 text-sm mb-3">Drag photos here, or</p>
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
          <Button disabled={busy} onClick={() => fileRef.current?.click()}>
            <FaUpload /> {busy ? "Uploading…" : "Choose photos"}
          </Button>
          <p className="text-xs text-neutral-500 mt-3">JPG, PNG, WebP or HEIC up to 25 MB. Photos are resized and optimised automatically.</p>
        </div>
        {message && <p className="text-sm text-neutral-300">{message}</p>}
      </Card>

      <Card
        title={`Photos (${visible.length})`}
        actions={
          <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="!w-auto">
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </Select>
        }
      >
        <p className="text-xs text-neutral-500">
          Edits save when you leave a field. The order here is the order used on the website when a category is selected.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((img, i) => (
            <div key={img.id} className={`rounded-lg border border-neutral-800 bg-neutral-900 overflow-hidden ${img.published ? "" : "opacity-60"}`}>
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.title} className="w-full aspect-[4/3] object-cover" loading="lazy" />
                {!img.published && (
                  <span className="absolute top-2 left-2 text-xs bg-black/80 px-2 py-1 rounded flex items-center gap-1">
                    <FaEyeSlash /> Hidden
                  </span>
                )}
              </div>
              <div className="p-3 space-y-2">
                <TextInput
                  value={img.title}
                  placeholder="Title"
                  onChange={(e) => patch(img.id, { title: e.target.value })}
                  onBlur={() => save(img)}
                />
                <div className="flex gap-2">
                  <Select
                    value={img.category}
                    onChange={(e) => {
                      const next = { ...img, category: e.target.value };
                      patch(img.id, next);
                      save(next);
                    }}
                  >
                    {!catLabel[img.category] && <option value={img.category}>{img.category}</option>}
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                  </Select>
                  <Select
                    value={img.type}
                    onChange={(e) => {
                      const next = { ...img, type: e.target.value };
                      patch(img.id, next);
                      save(next);
                    }}
                  >
                    <option value="color">Colour</option>
                    <option value="bnw">B&amp;W</option>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs text-neutral-400">
                    <input
                      type="checkbox"
                      checked={img.published}
                      onChange={(e) => {
                        const next = { ...img, published: e.target.checked };
                        patch(img.id, next);
                        save(next);
                      }}
                    />
                    Show on website
                  </label>
                  <div className="flex">
                    <IconBtn title="Move earlier" disabled={i === 0} onClick={() => moveImage(img.id, -1)}>
                      <FaArrowUp />
                    </IconBtn>
                    <IconBtn title="Move later" disabled={i === visible.length - 1} onClick={() => moveImage(img.id, 1)}>
                      <FaArrowDown />
                    </IconBtn>
                    <IconBtn title="Delete photo" onClick={() => remove(img)}>
                      <FaTrash />
                    </IconBtn>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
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

  return (
    <Card title="Gallery categories">
      <p className="text-xs text-neutral-500">
        These are the filter buttons on the gallery page. “All Archives” and “Monochrome” are always shown automatically.
      </p>
      <div className="space-y-2">
        {cats.map((c, i) => (
          <div key={c.id} className="flex gap-2 items-center">
            <TextInput
              value={c.label}
              onChange={(e) => setCats(cats.map((x) => (x.id === c.id ? { ...x, label: e.target.value } : x)))}
              onBlur={() => run(saveCategory({ id: c.id, label: c.label }))}
            />
            <span className="text-xs text-neutral-500 w-20 shrink-0">
              {images.filter((im) => im.category === c.slug).length} photos
            </span>
            <IconBtn
              title="Move up"
              disabled={i === 0}
              onClick={() => {
                const next = move(cats, i, i - 1);
                setCats(next);
                run(reorderCategories(next.map((x) => x.id)));
              }}
            >
              <FaArrowUp />
            </IconBtn>
            <IconBtn
              title="Move down"
              disabled={i === cats.length - 1}
              onClick={() => {
                const next = move(cats, i, i + 1);
                setCats(next);
                run(reorderCategories(next.map((x) => x.id)));
              }}
            >
              <FaArrowDown />
            </IconBtn>
            <IconBtn
              title="Delete category"
              onClick={() => confirm(`Delete category “${c.label}”?`) && run(deleteCategory(c.id))}
            >
              <FaTrash />
            </IconBtn>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <TextInput value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="New category name" />
        <Button
          disabled={!newLabel.trim()}
          onClick={async () => {
            await run(saveCategory({ label: newLabel }));
            setNewLabel("");
          }}
        >
          Add
        </Button>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </Card>
  );
}
