"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import type { CatalogData } from "@/lib/catalog";
import { api, basePath, type Item } from "./api";
import { BADGES, getPath, slugify, type Field } from "./schemas";

export const inputCls =
  "w-full rounded-[4px] border border-white/15 bg-graphite px-3 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-steel focus:border-red-light";
export const btnCls = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.14em] transition-colors disabled:opacity-50";
export const btnPrimary = `${btnCls} bg-red text-white hover:bg-red-dark`;
export const btnGhost = `${btnCls} border border-white/20 text-white hover:border-white/60`;
export const btnDanger = `${btnCls} border border-red/60 text-red-light hover:bg-red hover:text-white`;
export const iconBtn = "inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-sm text-white hover:border-white/60 disabled:opacity-30";

export const imgSrc = (src: string) => (src.startsWith("/") ? `${basePath}${src}` : src);

function Label({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-steel-light">
      {children}
    </label>
  );
}

/** Caricamento di una o più foto con anteprima. */
function Uploader({ multiple, onUploaded, setError }: { multiple: boolean; onUploaded: (paths: string[]) => void; setError: (e: string | null) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function onChange(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    const done: string[] = [];
    try {
      for (const f of Array.from(files)) done.push(await api.upload(f));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Caricamento non riuscito.");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
      if (done.length) onUploaded(done);
    }
  }
  return (
    <>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="hidden" onChange={(e) => onChange(e.target.files)} />
      <button type="button" className={btnGhost} disabled={busy} onClick={() => ref.current?.click()}>
        {busy ? "Caricamento…" : "Carica foto"}
      </button>
    </>
  );
}

function Thumb({ src, children }: { src: string; children?: ReactNode }) {
  return (
    <div className="relative w-32 shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imgSrc(src)} alt="" className="aspect-[4/5] w-32 rounded-[4px] bg-graphite-2 object-cover" />
      {children && <div className="mt-2 flex gap-1">{children}</div>}
    </div>
  );
}

export function FieldInput({
  field,
  item,
  catalog,
  onChange,
  onSlugTouched,
}: {
  field: Field;
  item: Item;
  catalog: CatalogData;
  onChange: (name: string, value: unknown) => void;
  onSlugTouched?: () => void;
}) {
  const id = useId();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const value = getPath(item, field.name);

  switch (field.type) {
    case "text":
      return (
        <div>
          <Label htmlFor={id}>
            {field.label}
            {field.required && " *"}
          </Label>
          <input
            id={id}
            className={inputCls}
            value={value ?? ""}
            maxLength={field.max}
            required={field.required}
            onChange={(e) => {
              let v = e.target.value;
              if (field.upper) v = v.toUpperCase();
              if (field.slugFrom) {
                v = v.toLowerCase().replace(/[^a-z0-9-]/g, "-");
                onSlugTouched?.();
              }
              onChange(field.name, v);
            }}
            onBlur={field.slugFrom ? (e) => onChange(field.name, slugify(e.target.value)) : undefined}
          />
          {field.slugFrom && value && <p className="mt-1 text-xs text-steel">/{value}/</p>}
        </div>
      );
    case "textarea":
      return (
        <div>
          <Label htmlFor={id}>{field.label}</Label>
          <textarea id={id} className={inputCls} rows={field.rows ?? 4} maxLength={field.max} value={value ?? ""} onChange={(e) => onChange(field.name, e.target.value)} />
        </div>
      );
    case "number":
      return (
        <div>
          <Label htmlFor={id}>
            {field.label}
            {field.required && " *"}
          </Label>
          <input
            id={id}
            type="number"
            className={`${inputCls} max-w-[12rem]`}
            min={field.min}
            max={field.max}
            value={value ?? ""}
            onChange={(e) => onChange(field.name, e.target.value === "" ? null : Number(e.target.value))}
          />
        </div>
      );
    case "price": {
      const onRequest = !!item.priceOnRequest;
      return (
        <div>
          <Label htmlFor={id}>{field.label}</Label>
          <div className="flex flex-wrap items-center gap-4">
            <input
              id={id}
              type="number"
              min={0}
              step="1"
              className={`${inputCls} max-w-[12rem]`}
              disabled={onRequest}
              value={onRequest ? "" : (value ?? "")}
              onChange={(e) => onChange(field.name, e.target.value === "" ? null : Number(e.target.value))}
            />
            <label className="flex items-center gap-2 text-sm text-white">
              <input
                type="checkbox"
                className="h-4 w-4 accent-red"
                checked={onRequest}
                onChange={(e) => {
                  onChange("priceOnRequest", e.target.checked);
                  if (e.target.checked) onChange(field.name, null);
                }}
              />
              Prezzo su richiesta
            </label>
          </div>
        </div>
      );
    }
    case "checkbox":
      return (
        <label className="flex items-center gap-3 text-sm text-white">
          <input type="checkbox" className="h-4 w-4 accent-red" checked={!!value} onChange={(e) => onChange(field.name, e.target.checked)} />
          {field.label}
        </label>
      );
    case "select": {
      const options = field.options(catalog, item);
      return (
        <div>
          <Label htmlFor={id}>
            {field.label}
            {field.required && " *"}
          </Label>
          <select id={id} className={inputCls} value={value ?? ""} onChange={(e) => onChange(field.name, e.target.value === "" ? null : e.target.value)}>
            <option value="">{field.required ? "Scegli…" : "Nessuna"}</option>
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      );
    }
    case "lines":
      return (
        <div>
          <Label htmlFor={id}>{field.label}</Label>
          <textarea
            id={id}
            className={inputCls}
            rows={Math.max(3, (value?.length ?? 0) + 1)}
            value={(value ?? []).join("\n")}
            onChange={(e) => onChange(field.name, e.target.value.split("\n"))}
            onBlur={(e) => onChange(field.name, e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))}
          />
        </div>
      );
    case "badges":
      return (
        <fieldset>
          <legend className="mb-1.5 font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-steel-light">{field.label}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {BADGES.map((b) => {
              const list: string[] = value ?? [];
              return (
                <label key={b} className="flex items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-red"
                    checked={list.includes(b)}
                    onChange={(e) => onChange(field.name, e.target.checked ? [...list, b] : list.filter((x) => x !== b))}
                  />
                  {b}
                </label>
              );
            })}
          </div>
        </fieldset>
      );
    case "image":
      return (
        <div>
          <Label>{field.label}</Label>
          <div className="flex flex-wrap items-end gap-4">
            {value && (
              <Thumb src={value}>
                <button type="button" className={iconBtn} aria-label="Rimuovi foto" onClick={() => onChange(field.name, null)}>
                  ×
                </button>
              </Thumb>
            )}
            <Uploader multiple={false} setError={setUploadError} onUploaded={(p) => onChange(field.name, p[0])} />
          </div>
          {uploadError && <p className="mt-2 text-sm text-red-light">{uploadError}</p>}
        </div>
      );
    case "images": {
      const list: string[] = value ?? [];
      const move = (i: number, d: number) => {
        const next = [...list];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(field.name, next);
      };
      return (
        <div>
          <Label>{field.label}</Label>
          <div className="flex flex-wrap items-end gap-4">
            {list.map((src, i) => (
              <Thumb key={src + i} src={src}>
                <button type="button" className={iconBtn} aria-label="Sposta a sinistra" disabled={i === 0} onClick={() => move(i, -1)}>
                  ←
                </button>
                <button type="button" className={iconBtn} aria-label="Sposta a destra" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                  →
                </button>
                <button type="button" className={iconBtn} aria-label="Rimuovi foto" onClick={() => onChange(field.name, list.filter((_, j) => j !== i))}>
                  ×
                </button>
              </Thumb>
            ))}
            <Uploader multiple setError={setUploadError} onUploaded={(p) => onChange(field.name, [...list, ...p])} />
          </div>
          {uploadError && <p className="mt-2 text-sm text-red-light">{uploadError}</p>}
        </div>
      );
    }
    case "subs":
      return <SubsField label={field.label} value={value ?? []} onChange={(v) => onChange(field.name, v)} catalog={catalog} />;
  }
}

/** Sottocategorie di una categoria: elenco modificabile e ordinabile. */
function SubsField({ label, value, onChange, catalog }: { label: string; value: Item[]; onChange: (v: Item[]) => void; catalog: CatalogData }) {
  const update = (i: number, patch: Item) => onChange(value.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: number) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const count = (subId: string) => catalog.products.filter((p) => p.sub === subId).length;
  return (
    <fieldset>
      <legend className="mb-3 font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-steel-light">{label}</legend>
      <div className="space-y-4">
        {value.map((s, i) => {
          const n = s.id ? count(s.id) : 0;
          return (
            <div key={s.id || `new-${i}`} className="rounded-[4px] border border-white/10 bg-graphite p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-xs text-steel">{s.id ? `${n} ${n === 1 ? "prodotto" : "prodotti"}` : "Nuova"}</span>
                <div className="flex gap-1">
                  <button type="button" className={iconBtn} aria-label="Sposta su" disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className={iconBtn} aria-label="Sposta giù" disabled={i === value.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button
                    type="button"
                    className={iconBtn}
                    aria-label="Elimina sottocategoria"
                    disabled={n > 0}
                    title={n > 0 ? "Sposta prima i prodotti in un'altra sottocategoria" : undefined}
                    onClick={() => onChange(value.filter((_, j) => j !== i))}
                  >
                    ×
                  </button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  className={inputCls}
                  placeholder="Nome"
                  aria-label="Nome sottocategoria"
                  value={s.name ?? ""}
                  onChange={(e) => update(i, s.id || s._slugTouched ? { name: e.target.value } : { name: e.target.value, slug: slugify(e.target.value) })}
                />
                <input
                  className={inputCls}
                  placeholder="indirizzo-slug"
                  aria-label="Indirizzo (slug) sottocategoria"
                  value={s.slug ?? ""}
                  onChange={(e) => update(i, { slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"), _slugTouched: true })}
                  onBlur={(e) => update(i, { slug: slugify(e.target.value) })}
                />
                <textarea className={`${inputCls} md:col-span-2`} rows={2} placeholder="Introduzione" aria-label="Introduzione sottocategoria" value={s.intro ?? ""} onChange={(e) => update(i, { intro: e.target.value })} />
              </div>
              <div className="mt-3">
                <FieldInput field={{ type: "image", name: "image", label: "Foto del riquadro" }} item={s} catalog={catalog} onChange={(_, v) => update(i, { image: v ?? undefined })} />
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" className={`${btnGhost} mt-4`} onClick={() => onChange([...value, { id: "", name: "", slug: "", intro: "" }])}>
        Aggiungi sottocategoria
      </button>
    </fieldset>
  );
}
