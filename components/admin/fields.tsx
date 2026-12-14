"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { STATUS_LABEL } from "@/data/limited";
import type { CatalogData } from "@/lib/catalog";
import { api, basePath, type Item } from "./api";
import { BADGES, getPath, slugify, type Field } from "./schemas";

// Stile semplice e leggibile: fondo chiaro, testo normale, campi grandi
export const inputCls =
  "w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 disabled:bg-neutral-100 disabled:text-neutral-400";
const btn = "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50";
export const btnPrimary = `${btn} bg-blue-600 text-white hover:bg-blue-700`;
export const btnGhost = `${btn} border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50`;
export const btnDanger = `${btn} border border-red-300 bg-white text-red-700 hover:bg-red-50`;
export const iconBtn =
  "inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-300 bg-white text-base text-neutral-700 hover:bg-neutral-50 disabled:opacity-30";

export const imgSrc = (src: string) => (src.startsWith("/") ? `${basePath}${src}` : src);

export function Label({ htmlFor, children, required }: { htmlFor?: string; children: ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-neutral-800">
      {children}
      {required && <span className="text-red-600"> *</span>}
    </label>
  );
}

/** Area foto: clic per scegliere o trascinamento dei file. */
function DropZone({ multiple, onUploaded }: { multiple: boolean; onUploaded: (paths: string[]) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList | File[] | null) {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setError(null);
    const done: string[] = [];
    try {
      for (const [i, f] of (multiple ? list : list.slice(0, 1)).entries()) {
        setBusy(list.length > 1 ? `Caricamento ${i + 1} di ${list.length}…` : "Caricamento…");
        done.push(await api.upload(f));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Caricamento non riuscito.");
    } finally {
      setBusy(null);
      if (ref.current) ref.current.value = "";
      if (done.length) onUploaded(done);
    }
  }

  return (
    <div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="hidden" onChange={(e) => upload(e.target.files)} />
      <button
        type="button"
        disabled={!!busy}
        onClick={() => ref.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files);
        }}
        className={`flex h-36 w-36 flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed text-sm ${
          over ? "border-blue-600 bg-blue-50 text-blue-700" : "border-neutral-300 bg-neutral-50 text-neutral-600 hover:border-neutral-400"
        }`}
      >
        <span className="text-2xl leading-none">+</span>
        <span>{busy ?? (multiple ? "Aggiungi foto" : "Scegli foto")}</span>
      </button>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

function Thumb({ src, badge, children }: { src: string; badge?: string; children?: ReactNode }) {
  return (
    <div className="w-36 shrink-0">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(src)} alt="" className="h-36 w-36 rounded-md border border-neutral-200 bg-neutral-100 object-cover" />
        {badge && <span className="absolute left-1.5 top-1.5 rounded bg-blue-600 px-1.5 py-0.5 text-xs font-semibold text-white">{badge}</span>}
      </div>
      {children && <div className="mt-2 flex gap-1">{children}</div>}
    </div>
  );
}

const Check = ({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) => (
  <label className="flex cursor-pointer items-center gap-2.5 text-base text-neutral-900">
    <input type="checkbox" className="h-5 w-5 accent-blue-600" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {children}
  </label>
);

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
  const value = getPath(item, field.name);

  switch (field.type) {
    case "text":
      return (
        <div>
          <Label htmlFor={id} required={field.required}>
            {field.label}
          </Label>
          <input
            id={id}
            className={inputCls}
            value={value ?? ""}
            maxLength={field.max}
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
          {field.slugFrom && value && <p className="mt-1 text-sm text-neutral-500">/{value}/</p>}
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
          <Label htmlFor={id} required={field.required}>
            {field.label}
          </Label>
          <input
            id={id}
            type="number"
            inputMode="numeric"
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
        <div className="space-y-3">
          <Check
            checked={onRequest}
            onChange={(v) => {
              onChange("priceOnRequest", v);
              if (v) onChange(field.name, null);
            }}
          >
            Prezzo su richiesta
          </Check>
          {!onRequest && (
            <div>
              <Label htmlFor={id}>{field.label}</Label>
              <div className="flex max-w-[14rem] items-center gap-2">
                <span className="text-neutral-500">€</span>
                <input
                  id={id}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="1"
                  className={inputCls}
                  value={value ?? ""}
                  onChange={(e) => onChange(field.name, e.target.value === "" ? null : Number(e.target.value))}
                />
              </div>
            </div>
          )}
        </div>
      );
    }
    case "checkbox":
      return (
        <Check checked={!!value} onChange={(v) => onChange(field.name, v)}>
          {field.label}
        </Check>
      );
    case "select": {
      const options = field.options(catalog, item);
      return (
        <div>
          <Label htmlFor={id} required={field.required}>
            {field.label}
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
          />
        </div>
      );
    case "badges": {
      const list: string[] = value ?? [];
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-neutral-800">{field.label}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {BADGES.map((b) => (
              <Check key={b} checked={list.includes(b)} onChange={(v) => onChange(field.name, v ? [...list, b] : list.filter((x) => x !== b))}>
                {b}
              </Check>
            ))}
          </div>
        </fieldset>
      );
    }
    case "image":
      return (
        <div>
          <Label>{field.label}</Label>
          <div className="flex flex-wrap items-start gap-4">
            {value && (
              <Thumb src={value}>
                <button type="button" className={`${btnGhost} w-full`} onClick={() => onChange(field.name, null)}>
                  Rimuovi
                </button>
              </Thumb>
            )}
            <DropZone multiple={false} onUploaded={(p) => onChange(field.name, p[0])} />
          </div>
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
          <div className="flex flex-wrap items-start gap-4">
            {list.map((src, i) => (
              <Thumb key={src + i} src={src} badge={i === 0 ? "Copertina" : undefined}>
                <button type="button" className={iconBtn} aria-label="Sposta prima" title="Sposta prima" disabled={i === 0} onClick={() => move(i, -1)}>
                  ←
                </button>
                <button type="button" className={iconBtn} aria-label="Sposta dopo" title="Sposta dopo" disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                  →
                </button>
                <button type="button" className={`${iconBtn} ml-auto text-red-700`} aria-label="Rimuovi foto" title="Rimuovi" onClick={() => onChange(field.name, list.filter((_, j) => j !== i))}>
                  ×
                </button>
              </Thumb>
            ))}
            <DropZone multiple onUploaded={(p) => onChange(field.name, [...list, ...p])} />
          </div>
        </div>
      );
    }
    case "subs":
      return <SubsField value={value ?? []} onChange={(v) => onChange(field.name, v)} catalog={catalog} />;
    case "limited":
      return <LimitedField value={value ?? null} onChange={(v) => onChange(field.name, v)} label={field.label} />;
  }
}

/** Scheda Limited Edition dentro il prodotto. */
function LimitedField({ value, onChange, label }: { value: Item | null; onChange: (v: Item | null) => void; label: string }) {
  const id = useId();
  const set = (patch: Item) => onChange({ ...(value ?? {}), ...patch });
  return (
    <div className="space-y-4">
      <Check checked={!!value} onChange={(v) => onChange(v ? { status: "in-arrivo", pieces: 0, era: "", details: [] } : null)}>
        {label}
      </Check>
      {value && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor={`${id}-s`} required>
              Stato
            </Label>
            <select id={`${id}-s`} className={inputCls} value={value.status} onChange={(e) => set({ status: e.target.value })}>
              {Object.entries(STATUS_LABEL).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor={`${id}-p`} required>
              Pezzi della serie
            </Label>
            <input id={`${id}-p`} type="number" min={0} className={inputCls} value={value.pieces ?? ""} onChange={(e) => set({ pieces: e.target.value === "" ? null : Number(e.target.value) })} />
          </div>
          <div>
            <Label htmlFor={`${id}-e`}>Epoca</Label>
            <input id={`${id}-e`} className={inputCls} maxLength={80} value={value.era ?? ""} onChange={(e) => set({ era: e.target.value })} />
          </div>
          <div className="sm:col-span-3">
            <Label htmlFor={`${id}-d`}>Dettagli (uno per riga)</Label>
            <textarea
              id={`${id}-d`}
              className={inputCls}
              rows={Math.max(3, (value.details?.length ?? 0) + 1)}
              value={(value.details ?? []).join("\n")}
              onChange={(e) => set({ details: e.target.value.split("\n") })}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Sottocategorie di una categoria: elenco modificabile e ordinabile. */
function SubsField({ value, onChange, catalog }: { value: Item[]; onChange: (v: Item[]) => void; catalog: CatalogData }) {
  const update = (i: number, patch: Item) => onChange(value.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: number) => {
    const next = [...value];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const count = (subId: string) => catalog.products.filter((p) => p.sub === subId).length;
  return (
    <div>
      <div className="space-y-4">
        {value.map((s, i) => {
          const n = s.id ? count(s.id) : 0;
          return (
            <div key={s.id || `new-${i}`} className="rounded-md border border-neutral-200 bg-neutral-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm text-neutral-600">{s.id ? `${n} ${n === 1 ? "prodotto" : "prodotti"}` : "Nuova sottocategoria"}</span>
                <div className="flex gap-1">
                  <button type="button" className={iconBtn} aria-label="Sposta su" title="Sposta su" disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className={iconBtn} aria-label="Sposta giù" title="Sposta giù" disabled={i === value.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button
                    type="button"
                    className={`${iconBtn} text-red-700`}
                    aria-label="Elimina sottocategoria"
                    disabled={n > 0}
                    title={n > 0 ? "Contiene prodotti: spostali prima in un'altra categoria" : "Elimina"}
                    onClick={() => window.confirm(`Eliminare la sottocategoria “${s.name || "senza nome"}”?`) && onChange(value.filter((_, j) => j !== i))}
                  >
                    ×
                  </button>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label required>Nome</Label>
                  <input
                    className={inputCls}
                    aria-label="Nome sottocategoria"
                    value={s.name ?? ""}
                    onChange={(e) => update(i, s.id || s._slugTouched ? { name: e.target.value } : { name: e.target.value, slug: slugify(e.target.value) })}
                  />
                </div>
                <div>
                  <Label required>Indirizzo della pagina</Label>
                  <input
                    className={inputCls}
                    aria-label="Indirizzo della pagina"
                    value={s.slug ?? ""}
                    onChange={(e) => update(i, { slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"), _slugTouched: true })}
                    onBlur={(e) => update(i, { slug: slugify(e.target.value) })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Introduzione</Label>
                  <textarea className={inputCls} rows={2} aria-label="Introduzione sottocategoria" value={s.intro ?? ""} onChange={(e) => update(i, { intro: e.target.value })} />
                </div>
              </div>
              <div className="mt-4">
                <FieldInput
                  field={{ type: "image", name: "image", label: "Foto del riquadro", group: "" }}
                  item={s}
                  catalog={catalog}
                  onChange={(_, v) => update(i, { image: v ?? undefined })}
                />
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" className={`${btnGhost} mt-4`} onClick={() => onChange([...value, { id: "", name: "", slug: "", intro: "" }])}>
        + Aggiungi sottocategoria
      </button>
    </div>
  );
}
