"use client";
import { useState } from "react";
import { FaArrowUp, FaArrowDown, FaTrash, FaPlus, FaChevronDown, FaChevronRight } from "react-icons/fa";
import { saveTour, deleteTour } from "../../../actions";
import EditorShell from "../../../_components/EditorShell";
import { Button, Card, Field, IconBtn, Select, TextInput, TextArea, move } from "../../../_components/ui";
import { ImageField, ImageListField, StringListField } from "../../../_components/fields";

const EMPTY = {
  type: "Premium",
  title: "",
  subtitle: "",
  highlight: "",
  focus: "",
  description: "",
  intro: "",
  duration: "",
  price: "",
  heroImage: "",
  overviewImage: "",
  routeimage: "",
  images: [],
  galleryImages: [],
  highlights: [],
  destinations: [],
  inclusions: [],
  exclusions: [],
  parts: [],
  published: true,
};

const toList = (v) => (Array.isArray(v) ? v : v ? [String(v)] : []);

export default function TourForm({ initial }) {
  const isNew = !initial;
  const [data, setData] = useState(() => {
    const merged = { ...EMPTY, ...(initial || {}) };
    // Activities were sometimes a single string; the editor always uses a list.
    merged.parts = (merged.parts || []).map((p) => ({
      ...p,
      days: (p.days || []).map((d) => ({ ...d, activities: toList(d.activities) })),
    }));
    return merged;
  });
  const [dirty, setDirty] = useState(false);
  const set = (key) => (value) => {
    setData((d) => ({ ...d, [key]: value }));
    setDirty(true);
  };
  const onText = (key) => (e) => set(key)(e.target.value);

  return (
    <EditorShell
      title={isNew ? "New tour" : data.title || "Edit tour"}
      backHref="/admin/tours"
      publicHref={initial ? `/tours/${initial.id}` : null}
      isNew={isNew}
      dirty={dirty}
      published={data.published !== false}
      onPublishedChange={set("published")}
      onSave={async () => {
        const id = await saveTour(initial?.id, data);
        setDirty(false);
        return id;
      }}
      onDelete={() => deleteTour(initial.id)}
    >
      <Card title="Basics">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tour name" hint="e.g. Pulli Trail">
            <TextInput value={data.title} onChange={onText("title")} />
          </Field>
          <Field label="Subtitle" hint="e.g. The Leopard Odyssey">
            <TextInput value={data.subtitle} onChange={onText("subtitle")} />
          </Field>
          <Field label="Tour type" hint="Used by the filter on the tours page">
            <Select value={data.type} onChange={onText("type")}>
              <option value="Premium">Premium</option>
              <option value="Luxury">Luxury</option>
            </Select>
          </Field>
          <Field label="Duration" hint="e.g. 15 Days / 14 Nights">
            <TextInput value={data.duration} onChange={onText("duration")} />
          </Field>
          <Field label="Price" hint="e.g. $5,999">
            <TextInput value={data.price} onChange={onText("price")} />
          </Field>
          <Field label="Tagline" hint="One line shown on the tour">
            <TextInput value={data.highlight} onChange={onText("highlight")} />
          </Field>
        </div>
        <Field label="Focus" hint="e.g. Big Cat Tracking, Dry Zone Safaris…">
          <TextInput value={data.focus} onChange={onText("focus")} />
        </Field>
        <Field label="Short description" hint="Shown on the tours list">
          <TextArea value={data.description} onChange={onText("description")} />
        </Field>
        <Field label="Introduction" hint="Shown at the top of the tour page">
          <TextArea value={data.intro} onChange={onText("intro")} />
        </Field>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Highlights">
          <StringListField value={data.highlights} onChange={set("highlights")} addLabel="Add highlight" />
        </Card>
        <Card title="Destinations covered">
          <StringListField value={data.destinations} onChange={set("destinations")} addLabel="Add destination" />
        </Card>
        <Card title="What's included">
          <StringListField multiline value={data.inclusions} onChange={set("inclusions")} addLabel="Add inclusion" />
        </Card>
        <Card title="Not included">
          <StringListField multiline value={data.exclusions} onChange={set("exclusions")} addLabel="Add exclusion" />
        </Card>
      </div>

      <Card title="Images">
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Banner image">
            <ImageField value={data.heroImage} onChange={set("heroImage")} />
          </Field>
          <Field label="Overview image">
            <ImageField value={data.overviewImage} onChange={set("overviewImage")} />
          </Field>
          <Field label="Route map image">
            <ImageField value={data.routeimage} onChange={set("routeimage")} />
          </Field>
        </div>
        <Field label="Tour photos" hint="The 1st photo is the card image on the tours page. Photos 2, 3, 4… are used as the banners for itinerary Part 1, Part 2, Part 3…">
          <ImageListField value={data.images} onChange={set("images")} />
        </Field>
        <Field label="Gallery photos (shown in the tour's gallery section)">
          <ImageListField value={data.galleryImages} onChange={set("galleryImages")} />
        </Field>
      </Card>

      <ItineraryEditor parts={data.parts} onChange={set("parts")} />
    </EditorShell>
  );
}

function ItineraryEditor({ parts, onChange }) {
  const [open, setOpen] = useState(() => new Set([0]));
  const toggle = (i) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  const updatePart = (i, fields) => onChange(parts.map((p, j) => (j === i ? { ...p, ...fields } : p)));

  return (
    <Card
      title="Day-by-day itinerary"
      actions={
        <Button
          variant="secondary"
          onClick={() => {
            onChange([...parts, { name: `PART ${parts.length + 1}: `, days: [] }]);
            setOpen((s) => new Set(s).add(parts.length));
          }}
        >
          <FaPlus /> Add part
        </Button>
      }
    >
      <p className="text-xs text-neutral-500">A tour is split into parts (e.g. “PART 1: The Northern Wilds (Day 1–7)”), and each part has days.</p>
      {parts.map((part, i) => (
        <div key={i} className="rounded-lg border border-neutral-800 bg-neutral-900">
          <div className="flex items-center gap-2 p-3">
            <IconBtn title={open.has(i) ? "Collapse" : "Expand"} onClick={() => toggle(i)}>
              {open.has(i) ? <FaChevronDown /> : <FaChevronRight />}
            </IconBtn>
            <TextInput value={part.name} onChange={(e) => updatePart(i, { name: e.target.value })} placeholder="Part title" />
            <span className="text-xs text-neutral-500 shrink-0">{part.days?.length || 0} days</span>
            <IconBtn title="Move part up" disabled={i === 0} onClick={() => onChange(move(parts, i, i - 1))}>
              <FaArrowUp />
            </IconBtn>
            <IconBtn title="Move part down" disabled={i === parts.length - 1} onClick={() => onChange(move(parts, i, i + 1))}>
              <FaArrowDown />
            </IconBtn>
            <IconBtn
              title="Delete part"
              onClick={() => confirm(`Delete “${part.name}” and all its days?`) && onChange(parts.filter((_, j) => j !== i))}
            >
              <FaTrash />
            </IconBtn>
          </div>
          {open.has(i) && (
            <div className="p-3 pt-0 space-y-3">
              {(part.days || []).map((day, d) => (
                <DayEditor
                  key={d}
                  day={day}
                  first={d === 0}
                  last={d === part.days.length - 1}
                  onChange={(fields) => updatePart(i, { days: part.days.map((x, k) => (k === d ? { ...x, ...fields } : x)) })}
                  onMove={(dir) => updatePart(i, { days: move(part.days, d, d + dir) })}
                  onDelete={() => confirm(`Delete ${day.day || "this day"}?`) && updatePart(i, { days: part.days.filter((_, k) => k !== d) })}
                />
              ))}
              <Button
                variant="secondary"
                onClick={() =>
                  updatePart(i, {
                    days: [...(part.days || []), { day: `Day `, destination: "", accommodation: "", activities: [""] }],
                  })
                }
              >
                <FaPlus /> Add day
              </Button>
            </div>
          )}
        </div>
      ))}
    </Card>
  );
}

function DayEditor({ day, first, last, onChange, onMove, onDelete }) {
  return (
    <div className="rounded-md border border-neutral-800 bg-neutral-950 p-3 space-y-3">
      <div className="flex gap-2 items-start">
        <div className="grid gap-2 md:grid-cols-3 flex-1">
          <Field label="Day">
            <TextInput value={day.day} onChange={(e) => onChange({ day: e.target.value })} placeholder="Day 1 or Day 3–5" />
          </Field>
          <Field label="Where">
            <TextInput value={day.destination} onChange={(e) => onChange({ destination: e.target.value })} placeholder="Arrival & Negombo" />
          </Field>
          <Field label="Accommodation">
            <TextInput value={day.accommodation} onChange={(e) => onChange({ accommodation: e.target.value })} placeholder="3–5 Star Hotel (BB)" />
          </Field>
        </div>
        <div className="flex pt-6">
          <IconBtn title="Move day up" disabled={first} onClick={() => onMove(-1)}>
            <FaArrowUp />
          </IconBtn>
          <IconBtn title="Move day down" disabled={last} onClick={() => onMove(1)}>
            <FaArrowDown />
          </IconBtn>
          <IconBtn title="Delete day" onClick={onDelete}>
            <FaTrash />
          </IconBtn>
        </div>
      </div>
      <Field label="Activities (one paragraph each)">
        <StringListField multiline value={day.activities} onChange={(v) => onChange({ activities: v })} addLabel="Add paragraph" />
      </Field>
    </div>
  );
}
