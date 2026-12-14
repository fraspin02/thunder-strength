"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { CatalogData } from "@/lib/catalog";
import { api, KEY_OF, type Item } from "./api";
import { btnDanger, btnGhost, btnPrimary, FieldInput, iconBtn, imgSrc, inputCls } from "./fields";
import { getPath, setPath, slugify, type Section } from "./schemas";

type Props = {
  section: Section;
  catalog: CatalogData;
  onCatalog: (c: CatalogData) => void;
  run: <T>(fn: () => Promise<T>, okMessage?: string) => Promise<T | undefined>;
};

/** Pulisce i campi di servizio e completa gli id mancanti delle sottocategorie. */
function prepare(item: Item): Item {
  const out: Item = { ...item };
  if (Array.isArray(out.subs)) {
    out.subs = out.subs.map(({ _slugTouched, ...s }: Item) => ({ ...s, id: s.id || slugify(s.slug || s.name || "") }));
  }
  for (const k of ["details", "machines"]) if (Array.isArray(out[k])) out[k] = out[k].map((s: string) => s.trim()).filter(Boolean);
  return out;
}

export default function EntityEditor({ section, catalog, onCatalog, run }: Props) {
  const key = KEY_OF[section.collection];
  const list = catalog[section.collection] as Item[];
  const [editing, setEditing] = useState<{ item: Item; originalKey: string | null } | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((it) => JSON.stringify([it.name, it.slug, it.city, it.region, it.category]).toLowerCase().includes(q));
  }, [list, query]);

  function open(item: Item | null) {
    setError(null);
    setSlugTouched(!!item);
    setEditing(item ? { item: structuredClone(item), originalKey: String(item[key]) } : { item: section.empty(), originalKey: null });
    window.scrollTo({ top: 0 });
  }

  function change(name: string, value: unknown) {
    setEditing((e) => {
      if (!e) return e;
      let item = setPath(e.item, name, value);
      // Nuovo elemento: lo slug segue il nome finché non viene modificato a mano
      const slugField = section.fields.find((f) => f.type === "text" && f.slugFrom === name);
      if (slugField && !slugTouched && e.originalKey === null && typeof value === "string") item = setPath(item, slugField.name, slugify(value));
      return { ...e, item };
    });
  }

  async function save(ev: FormEvent) {
    ev.preventDefault();
    if (!editing) return;
    const missing = section.fields.find((f) => "required" in f && f.required && (getPath(editing.item, f.name) ?? "") === "");
    if (missing) return setError(`${missing.label} è obbligatorio.`);
    setBusy(true);
    setError(null);
    try {
      const next = await api.save(section.collection, prepare(editing.item), editing.originalKey);
      onCatalog(next);
      setEditing(null);
      window.scrollTo({ top: 0 });
      await run(async () => undefined, "Salvato");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Salvataggio non riuscito.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: Item) {
    const r = section.row(item, catalog);
    if (!window.confirm(`Eliminare “${r.title}”?`)) return;
    const next = await run(() => api.remove(section.collection, String(item[key])), "Eliminato");
    if (next) {
      onCatalog(next);
      setEditing(null);
    }
  }

  async function move(index: number, d: number) {
    const keys = list.map((it) => String(it[key]));
    [keys[index], keys[index + d]] = [keys[index + d], keys[index]];
    const next = await run(() => api.reorder(section.collection, keys));
    if (next) onCatalog(next);
  }

  if (editing) {
    const isNew = editing.originalKey === null;
    return (
      <form onSubmit={save} className="max-w-3xl" noValidate>
        <button type="button" className="eyebrow mb-6 text-[0.65rem] hover:text-white" onClick={() => setEditing(null)}>
          ← {section.title}
        </button>
        <h1 className="h-display text-[2rem] leading-none md:text-[2.6rem]">{isNew ? `Nuovo ${section.singular}` : section.row(editing.item, catalog).title || section.singular}</h1>
        {error && (
          <p role="alert" className="mt-6 rounded-[4px] border border-red/50 bg-red/10 px-4 py-3 text-sm text-white">
            {error}
          </p>
        )}
        <div className="mt-8 space-y-6">
          {section.fields.map((f) => (
            <FieldInput key={f.name} field={f} item={editing.item} catalog={catalog} onChange={change} onSlugTouched={() => setSlugTouched(true)} />
          ))}
        </div>
        <div className="sticky bottom-0 mt-10 flex flex-wrap items-center gap-3 border-t border-white/10 bg-chassis/95 py-4 backdrop-blur">
          <button type="submit" className={btnPrimary} disabled={busy}>
            {busy ? "Salvataggio…" : "Salva"}
          </button>
          <button type="button" className={btnGhost} onClick={() => setEditing(null)}>
            Annulla
          </button>
          {!isNew && (
            <button type="button" className={`${btnDanger} ml-auto`} onClick={() => remove(editing.item)}>
              Elimina
            </button>
          )}
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h-display text-[2rem] leading-none md:text-[2.6rem]">{section.title}</h1>
          <p className="eyebrow mt-3 text-[0.62rem]">{list.length} elementi</p>
        </div>
        <button type="button" className={btnPrimary} onClick={() => open(null)}>
          Aggiungi
        </button>
      </div>

      {section.searchable && (
        <input type="search" className={`${inputCls} mt-8 max-w-sm`} placeholder="Cerca" aria-label="Cerca" value={query} onChange={(e) => setQuery(e.target.value)} />
      )}

      <ul className="mt-6 divide-y divide-white/10 border-y border-white/10">
        {visible.map((it) => {
          const index = list.indexOf(it);
          const r = section.row(it, catalog);
          return (
            <li key={String(it[key])} className={`flex items-center gap-4 py-3 ${r.muted ? "opacity-60" : ""}`}>
              {r.image !== undefined && (
                <div className="h-14 w-12 shrink-0 overflow-hidden rounded-[3px] bg-graphite-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.image && <img src={imgSrc(r.image)} alt="" className="h-full w-full object-cover" />}
                </div>
              )}
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => open(it)}>
                <span className="block truncate font-display text-lg font-bold uppercase italic leading-tight text-white hover:text-red-light">{r.title}</span>
                <span className="block truncate text-xs text-steel-light">{r.meta}</span>
              </button>
              {!query && (
                <div className="flex shrink-0 gap-1">
                  <button type="button" className={iconBtn} aria-label="Sposta su" disabled={index === 0} onClick={() => move(index, -1)}>
                    ↑
                  </button>
                  <button type="button" className={iconBtn} aria-label="Sposta giù" disabled={index === list.length - 1} onClick={() => move(index, 1)}>
                    ↓
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
