"use client";

import { useActionState, useState } from "react";
import type { SiteContent } from "@/lib/content";
import { saveContentAction } from "../../actions";

type Section = keyof SiteContent;

export function ContentForm({ initial }: { initial: SiteContent }) {
  const [c, setC] = useState<SiteContent>(initial);
  const [state, action, pending] = useActionState(saveContentAction, null);

  const set = <S extends Section, K extends keyof SiteContent[S]>(s: S, k: K, v: SiteContent[S][K]) =>
    setC((prev) => ({ ...prev, [s]: { ...prev[s], [k]: v } }));

  const text = (s: Section, k: string, label: string, opts: { long?: boolean; type?: string } = {}) => {
    const value = (c[s] as Record<string, unknown>)[k] as string;
    const id = `${s}-${k}`;
    return (
      <div className={opts.long ? "sm:col-span-2" : ""}>
        <label className="label" htmlFor={id}>{label}</label>
        {opts.long ? (
          <textarea id={id} rows={3} value={value} onChange={(e) => set(s, k as never, e.target.value as never)} className="field" />
        ) : (
          <input id={id} type={opts.type ?? "text"} value={value} onChange={(e) => set(s, k as never, e.target.value as never)} className="field" />
        )}
      </div>
    );
  };

  const lines = (s: Section, k: string, label: string, hint: string) => {
    const value = ((c[s] as Record<string, unknown>)[k] as string[]).join("\n");
    const id = `${s}-${k}`;
    return (
      <div className="sm:col-span-2">
        <label className="label" htmlFor={id}>{label}</label>
        <textarea id={id} rows={4} value={value} onChange={(e) => set(s, k as never, e.target.value.split("\n") as never)} className="field" />
        <p className="mt-1 text-xs text-muted">{hint}</p>
      </div>
    );
  };

  return (
    <form action={action} className="mt-6 space-y-6">
      <input type="hidden" name="data" value={JSON.stringify(c)} />

      <Card title="Brand">
        {text("brand", "name", "Studio name")}
        {text("brand", "tagline", "Tagline")}
      </Card>

      <Card title="Top of the page">
        {text("hero", "kicker", "Small heading")}
        {lines("hero", "lines", "Big headline", "One line per row, e.g. Design. / Create. / Inspire.")}
        {text("hero", "intro", "Introduction", { long: true })}
      </Card>

      <Card title="Services">
        {text("services", "kicker", "Small heading")}
        {text("services", "title", "Heading")}
        {text("services", "intro", "Introduction", { long: true })}
        <div className="sm:col-span-2">
          <RowList
            label="Services"
            items={c.services.items}
            blank={{ tag: "", title: "", description: "" }}
            fields={[
              { key: "tag", label: "Tag" },
              { key: "title", label: "Service" },
              { key: "description", label: "Description", long: true },
            ]}
            onChange={(items) => set("services", "items", items)}
          />
        </div>
      </Card>

      <Card title="Work section">
        {text("work", "kicker", "Small heading")}
        {text("work", "title", "Heading")}
        {text("work", "intro", "Introduction", { long: true })}
      </Card>

      <Card title="About">
        {text("about", "kicker", "Small heading")}
        {text("about", "title", "Heading")}
        {lines("about", "paragraphs", "About text", "One paragraph per line.")}
        {text("about", "approachTitle", "Approach heading")}
        {text("about", "approachText", "Approach text", { long: true })}
        {lines("about", "values", "Values", "One value per line.")}
      </Card>

      <Card title="Process">
        {text("process", "kicker", "Small heading")}
        {text("process", "title", "Heading")}
        {text("process", "intro", "Introduction", { long: true })}
        <div className="sm:col-span-2">
          <RowList
            label="Steps"
            items={c.process.steps}
            blank={{ title: "", description: "" }}
            fields={[
              { key: "title", label: "Step" },
              { key: "description", label: "Description", long: true },
            ]}
            onChange={(steps) => set("process", "steps", steps)}
          />
        </div>
      </Card>

      <Card title="Contact">
        {text("contact", "kicker", "Small heading")}
        {text("contact", "title", "Heading")}
        {text("contact", "text", "Text", { long: true })}
        {text("contact", "email", "Email", { type: "email" })}
        {text("contact", "phone", "Phone")}
        {text("contact", "whatsapp", "WhatsApp number (with country code)")}
        {text("contact", "instagram", "Instagram link", { type: "url" })}
        {text("contact", "behance", "Behance link", { type: "url" })}
      </Card>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t border-line bg-soft/95 px-4 py-3 backdrop-blur md:-mx-10 md:px-10">
        <button type="submit" disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save changes"}</button>
        {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
        {state?.ok && <p role="status" className="text-sm text-green-700">{state.ok}</p>}
      </div>
    </form>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

type Field<T> = { key: keyof T & string; label: string; long?: boolean };

function RowList<T extends Record<string, string>>({
  label,
  items,
  blank,
  fields,
  onChange,
}: {
  label: string;
  items: T[];
  blank: T;
  fields: Field<T>[];
  onChange: (items: T[]) => void;
}) {
  const update = (i: number, key: keyof T, v: string) => onChange(items.map((it, j) => (j === i ? { ...it, [key]: v } : it)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <p className="label">{label}</p>
      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={i} className="rounded-lg border border-line p-3">
            <div className="grid gap-2 sm:grid-cols-[1fr_2fr]">
              {fields.map((f) =>
                f.long ? (
                  <textarea key={f.key} aria-label={f.label} placeholder={f.label} rows={2} value={it[f.key]} onChange={(e) => update(i, f.key, e.target.value)} className="field sm:col-span-2" />
                ) : (
                  <input key={f.key} aria-label={f.label} placeholder={f.label} value={it[f.key]} onChange={(e) => update(i, f.key, e.target.value)} className="field" />
                ),
              )}
            </div>
            <div className="mt-2 flex gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="btn-ghost px-2 py-1 text-xs" aria-label="Move up">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="btn-ghost px-2 py-1 text-xs" aria-label="Move down">↓</button>
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="btn-danger ml-auto px-2 py-1 text-xs">Remove</button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => onChange([...items, { ...blank }])} className="btn-ghost mt-3 text-xs">+ Add</button>
    </div>
  );
}
