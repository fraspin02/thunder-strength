"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { CatalogData } from "@/lib/catalog";
import { api, KEY_OF, type Item } from "./api";
import { btnDanger, btnGhost, btnPrimary, FieldInput, iconBtn, imgSrc, inputCls } from "./fields";
import { ADVANCED, getPath, setPath, slugify, type Section } from "./schemas";
import { confirmLeave, setUnsaved } from "./unsaved";

type Props = {
  section: Section;
  catalog: CatalogData;
  onCatalog: (c: CatalogData) => void;
  run: <T>(fn: () => Promise<T>, okMessage?: string) => Promise<T | undefined>;
  /** Apri subito il modulo di un nuovo elemento */
  startNew?: boolean;
};

const siteBase = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Pulisce i campi di servizio e completa quelli automatici. */
function prepare(section: Section, item: Item, catalog: CatalogData): Item {
  let out: Item = { ...item };
  if (Array.isArray(out.subs)) {
    out.subs = out.subs.map(({ _slugTouched, ...s }: Item) => ({ ...s, id: s.id || slugify(s.slug || s.name || "") }));
  }
  const clean = (list: unknown) => (Array.isArray(list) ? list.map((s: string) => s.trim()).filter(Boolean) : list);
  for (const k of ["details", "machines"]) if (k in out) out[k] = clean(out[k]);
  if (out.limited) out.limited = { ...out.limited, details: clean(out.limited.details) };
  if (section.prepare) out = section.prepare(out, catalog);
  return out;
}

export default function EntityEditor({ section, catalog, onCatalog, run, startNew }: Props) {
  const key = KEY_OF[section.collection];
  const list = catalog[section.collection] as Item[];
  const [editing, setEditing] = useState<{ item: Item; originalKey: string | null; initial: string } | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const dirty = !!editing && JSON.stringify(editing.item) !== editing.initial;
  useEffect(() => {
    setUnsaved(dirty);
    return () => setUnsaved(false);
  }, [dirty]);

  useEffect(() => {
    if (startNew) open(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startNew]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter(
      (it) =>
        (!filter || !section.filter || section.filter.match(it, filter, catalog)) &&
        (!q || JSON.stringify([it.name, it.slug, it.city, it.region, it.category]).toLowerCase().includes(q)),
    );
  }, [list, query, filter, section, catalog]);

  function open(item: Item | null, duplicate = false) {
    setError(null);
    let data = item ? structuredClone(item) : section.empty();
    if (item && section.load) data = section.load(data, catalog);
    if (duplicate) {
      delete data.id;
      data.name = `${data.name} (copia)`;
      if ("slug" in data) data.slug = slugify(data.name);
      if (data.limited) data.limited = null;
    }
    setSlugTouched(!!item && !duplicate);
    setEditing({ item: data, originalKey: item && !duplicate ? String(item[key]) : null, initial: JSON.stringify(data) });
    window.scrollTo({ top: 0 });
  }

  function close() {
    if (!confirmLeave()) return;
    setUnsaved(false);
    setEditing(null);
    window.scrollTo({ top: 0 });
  }

  function change(name: string, value: unknown) {
    setEditing((e) => {
      if (!e) return e;
      let item = setPath(e.item, name, value);
      // Nuovo elemento: l'indirizzo segue il nome finché non viene modificato a mano
      const slugField = section.fields.find((f) => f.type === "text" && f.slugFrom === name);
      if (slugField && !slugTouched && e.originalKey === null && typeof value === "string") item = setPath(item, slugField.name, slugify(value));
      return { ...e, item };
    });
  }

  async function save(ev: FormEvent) {
    ev.preventDefault();
    if (!editing) return;
    const missing = section.fields.find((f) => "required" in f && f.required && (getPath(editing.item, f.name) ?? "") === "");
    if (missing) return setError(`Compila il campo “${missing.label}”.`);
    setBusy(true);
    setError(null);
    try {
      const next = await api.save(section.collection, prepare(section, editing.item, catalog), editing.originalKey);
      setUnsaved(false);
      onCatalog(next);
      setEditing(null);
      window.scrollTo({ top: 0 });
      await run(async () => undefined, "Salvato");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Salvataggio non riuscito.");
      window.scrollTo({ top: 0 });
    } finally {
      setBusy(false);
    }
  }

  async function remove(item: Item) {
    const r = section.row(item, catalog);
    if (!window.confirm(`Eliminare ${section.the} “${r.title}”?\n\nPotrai recuperarlo dalla Cronologia.`)) return;
    const next = await run(() => api.remove(section.collection, String(item[key])), "Eliminato");
    if (next) {
      setUnsaved(false);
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

  /* ---------- Modulo ---------- */
  if (editing) {
    const isNew = editing.originalKey === null;
    const groups = [...new Set(section.fields.map((f) => f.group))];
    const renderFields = (g: string) =>
      section.fields
        .filter((f) => f.group === g)
        .map((f) => <FieldInput key={f.name} field={f} item={editing.item} catalog={catalog} onChange={change} onSlugTouched={() => setSlugTouched(true)} />);
    const url = !isNew && section.viewUrl ? section.viewUrl(editing.item) : null;

    return (
      <form onSubmit={save} className="max-w-3xl pb-24" noValidate>
        <button type="button" className="mb-4 text-sm text-blue-700 hover:underline" onClick={close}>
          ← Torna a {section.title}
        </button>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-2xl font-bold text-neutral-900">{isNew ? section.newLabel : section.row(editing.item, catalog).title || section.title}</h1>
          {url && (
            <a href={`${siteBase}${url}`} target="_blank" rel="noopener" className="text-sm text-blue-700 hover:underline">
              Vedi sul sito ↗
            </a>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-base text-red-800">
            {error}
          </p>
        )}

        <div className="mt-6 space-y-6">
          {groups
            .filter((g) => g !== ADVANCED)
            .map((g) => (
              <section key={g} className="rounded-lg border border-neutral-200 bg-white p-5">
                {groups.length > 1 && <h2 className="mb-4 text-lg font-semibold text-neutral-900">{g}</h2>}
                <div className="space-y-5">{renderFields(g)}</div>
              </section>
            ))}
          {groups.includes(ADVANCED) && (
            <details className="rounded-lg border border-neutral-200 bg-white p-5">
              <summary className="cursor-pointer text-lg font-semibold text-neutral-900">{ADVANCED}</summary>
              <div className="mt-5 space-y-5">{renderFields(ADVANCED)}</div>
            </details>
          )}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 backdrop-blur md:left-60">
          <div className="flex max-w-3xl flex-wrap items-center gap-3 px-5 py-3 md:px-10">
            <button type="submit" className={btnPrimary} disabled={busy}>
              {busy ? "Salvataggio…" : "Salva"}
            </button>
            <button type="button" className={btnGhost} onClick={close}>
              Annulla
            </button>
            {dirty && <span className="text-sm text-amber-700">Modifiche non salvate</span>}
            {!isNew && (
              <button type="button" className={`${btnDanger} ml-auto`} onClick={() => remove(list.find((it) => String(it[key]) === editing.originalKey) ?? editing.item)}>
                Elimina
              </button>
            )}
          </div>
        </div>
      </form>
    );
  }

  /* ---------- Elenco ---------- */
  const filtered = !!query || !!filter;
  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">{section.title}</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {filtered ? `${visible.length} di ${list.length}` : list.length} {list.length === 1 ? "elemento" : "elementi"}
          </p>
        </div>
        <button type="button" className={btnPrimary} onClick={() => open(null)}>
          + {section.newLabel}
        </button>
      </div>

      {(section.searchable || section.filter) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {section.searchable && (
            <input type="search" className={`${inputCls} max-w-xs`} placeholder="Cerca per nome" aria-label="Cerca per nome" value={query} onChange={(e) => setQuery(e.target.value)} />
          )}
          {section.filter && (
            <select className={`${inputCls} max-w-xs`} aria-label={section.filter.label} value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">{section.filter.label}: tutte</option>
              {section.filter.options(catalog).map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {list.length === 0 ? (
        <p className="mt-8 text-neutral-500">Nessun elemento.</p>
      ) : (
        <ul className="mt-6 divide-y divide-neutral-200 overflow-hidden rounded-lg border border-neutral-200 bg-white">
          {visible.map((it) => {
            const index = list.indexOf(it);
            const r = section.row(it, catalog);
            const url = section.viewUrl?.(it);
            return (
              <li key={String(it[key])} className={`flex flex-wrap items-center gap-4 px-4 py-3 sm:flex-nowrap ${r.muted ? "bg-neutral-50" : ""}`}>
                {r.image !== undefined && (
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-neutral-200 bg-neutral-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.image && <img src={imgSrc(r.image)} alt="" className="h-full w-full object-cover" />}
                  </div>
                )}
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => open(it)}>
                  <span className={`block truncate text-base font-semibold ${r.muted ? "text-neutral-500" : "text-neutral-900"} hover:text-blue-700`}>{r.title}</span>
                  <span className="block truncate text-sm text-neutral-500">{r.meta}</span>
                </button>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button type="button" className={btnGhost} onClick={() => open(it)}>
                    Modifica
                  </button>
                  {section.duplicable && (
                    <button type="button" className={btnGhost} onClick={() => open(it, true)}>
                      Duplica
                    </button>
                  )}
                  {url && !r.muted && (
                    <a href={`${siteBase}${url}`} target="_blank" rel="noopener" className={btnGhost} title="Vedi sul sito">
                      ↗
                    </a>
                  )}
                  {!filtered && (
                    <>
                      <button type="button" className={iconBtn} aria-label="Sposta su" title="Sposta su" disabled={index === 0} onClick={() => move(index, -1)}>
                        ↑
                      </button>
                      <button type="button" className={iconBtn} aria-label="Sposta giù" title="Sposta giù" disabled={index === list.length - 1} onClick={() => move(index, 1)}>
                        ↓
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
