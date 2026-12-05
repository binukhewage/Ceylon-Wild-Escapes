"use client";
import { useState } from "react";
import { saveDestination, deleteDestination } from "../../../actions";
import EditorShell from "../../../_components/EditorShell";
import { Card, Field, TextInput, TextArea } from "../../../_components/ui";
import { ImageField, ImageListField, StringListField } from "../../../_components/fields";

const EMPTY = {
  name: "",
  shortName: "",
  slug: "",
  accesstype: "",
  city: "",
  location: "",
  description: "",
  longDescription: [],
  highlights: [],
  animals: [],
  heroimage: "",
  images: [],
  googleMapUrl: "",
  stats: { area: "", established: "", focus: "" },
  published: true,
};

// Accepts either a Google Maps "embed" URL or the full <iframe …> code.
function extractMapUrl(v) {
  const m = String(v).match(/src="([^"]+)"/);
  return m ? m[1] : v;
}

export default function DestinationForm({ initial }) {
  const isNew = !initial;
  const [data, setData] = useState(() => ({ ...EMPTY, ...(initial || {}) }));
  const [dirty, setDirty] = useState(false);
  const set = (key) => (value) => {
    setData((d) => ({ ...d, [key]: value }));
    setDirty(true);
  };
  const onText = (key) => (e) => set(key)(e.target.value);

  return (
    <EditorShell
      title={isNew ? "New destination" : data.name || "Edit destination"}
      eyebrow={isNew ? "Destinations" : "Edit destination"}
      backLabel="All destinations"
      backHref="/admin/destinations"
      publicHref={initial ? `/destinations/${initial.id}` : null}
      isNew={isNew}
      dirty={dirty}
      published={data.published !== false}
      onPublishedChange={set("published")}
      onSave={async () => {
        const id = await saveDestination(initial?.id, data);
        setDirty(false);
        return id;
      }}
      onDelete={() => deleteDestination(initial.id)}
    >
      <Card title="Basics">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Full name" hint="Shown as the page heading, e.g. WILPATTU NATIONAL PARK">
            <TextInput value={data.name} onChange={onText("name")} />
          </Field>
          <Field label="Short name" hint="Used on cards, e.g. WILPATTU">
            <TextInput value={data.shortName} onChange={onText("shortName")} />
          </Field>
          <Field label="Display name" hint="e.g. Wilpattu National Park">
            <TextInput value={data.slug} onChange={onText("slug")} />
          </Field>
          <Field label="Access type" hint="e.g. Jeep Safaris, Walking Trails">
            <TextInput value={data.accesstype} onChange={onText("accesstype")} />
          </Field>
          <Field label="Location" hint="e.g. North West, Sri Lanka">
            <TextInput value={data.location} onChange={onText("location")} />
          </Field>
          <Field label="City (optional)">
            <TextInput value={data.city || ""} onChange={onText("city")} />
          </Field>
        </div>
        <Field label="Short description" hint="Shown on the destinations list page">
          <TextArea value={data.description} onChange={onText("description")} rows={4} />
        </Field>
      </Card>

      <Card title="Full description (paragraphs)">
        <StringListField multiline value={data.longDescription} onChange={set("longDescription")} addLabel="Add paragraph" />
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Highlights">
          <StringListField value={data.highlights} onChange={set("highlights")} addLabel="Add highlight" />
        </Card>
        <Card title="Wildlife you can see">
          <StringListField value={data.animals} onChange={set("animals")} addLabel="Add animal" />
        </Card>
      </div>

      <Card title="Quick stats">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["area", "Area", "e.g. 1,317 km²"],
            ["established", "Established", "e.g. 1938"],
            ["focus", "Known for", "e.g. Leopards"],
          ].map(([key, label, ph]) => (
            <Field key={key} label={label}>
              <TextInput
                value={data.stats?.[key] || ""}
                placeholder={ph}
                onChange={(e) => set("stats")({ ...(data.stats || {}), [key]: e.target.value })}
              />
            </Field>
          ))}
        </div>
      </Card>

      <Card title="Images">
        <Field label="Banner image">
          <ImageField value={data.heroimage} onChange={set("heroimage")} />
        </Field>
        <Field label="Photo gallery for this destination">
          <ImageListField value={data.images} onChange={set("images")} />
        </Field>
      </Card>

      <Card title="Map">
        <Field label="Google Maps embed link" hint="In Google Maps: Share → Embed a map → Copy HTML, then paste it here.">
          <TextInput value={data.googleMapUrl} onChange={(e) => set("googleMapUrl")(extractMapUrl(e.target.value))} />
        </Field>
      </Card>
    </EditorShell>
  );
}
