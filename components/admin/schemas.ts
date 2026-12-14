// Definizione delle sezioni del pannello: campi dei moduli, colonne degli elenchi, valori iniziali.
import type { CatalogData } from "@/lib/catalog";
import { formatPrice } from "@/data/products";
import { STATUS_LABEL } from "@/data/limited";
import type { CollectionName, Item } from "./api";

export const BADGES = ["Nuovo", "Pro", "Best seller", "B2B", "Limited Edition", "Usato"];

type Option = { value: string; label: string };

export type Field =
  | { type: "text"; name: string; label: string; required?: boolean; max?: number; slugFrom?: string; upper?: boolean }
  | { type: "textarea"; name: string; label: string; max?: number; rows?: number }
  | { type: "number"; name: string; label: string; required?: boolean; min?: number; max?: number }
  | { type: "price"; name: string; label: string }
  | { type: "checkbox"; name: string; label: string }
  | { type: "select"; name: string; label: string; required?: boolean; options: (c: CatalogData, item: Item) => Option[] }
  | { type: "lines"; name: string; label: string }
  | { type: "badges"; name: string; label: string }
  | { type: "image"; name: string; label: string }
  | { type: "images"; name: string; label: string }
  | { type: "subs"; name: string; label: string };

export type Section = {
  collection: CollectionName;
  title: string;
  singular: string;
  fields: Field[];
  empty: () => Item;
  /** Testo principale e secondario della riga nell'elenco */
  row: (item: Item, c: CatalogData) => { title: string; meta: string; image?: string | null; muted?: boolean };
  searchable?: boolean;
};

const subOptions = (c: CatalogData): Option[] =>
  c.categories.flatMap((cat) => cat.subs.map((s) => ({ value: s.id, label: `${cat.name} › ${s.name}` })));

export const SECTIONS: Section[] = [
  {
    collection: "products",
    title: "Prodotti",
    singular: "prodotto",
    searchable: true,
    empty: () => ({ slug: "", name: "", category: "", line: null, sub: "", description: "", price: null, priceOnRequest: true, images: [], specs: { peso: "", ingombro: "", caricoMax: "", materiale: "" }, badges: [], hidden: false }),
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 160 },
      { type: "text", name: "slug", label: "Indirizzo (slug)", required: true, max: 80, slugFrom: "name" },
      { type: "select", name: "sub", label: "Sottocategoria", required: true, options: subOptions },
      { type: "select", name: "line", label: "Linea", options: (c) => c.lines.map((l) => ({ value: l.id, label: l.name })) },
      { type: "text", name: "category", label: "Etichetta sopra il nome", max: 80 },
      { type: "price", name: "price", label: "Prezzo (€, IVA inclusa)" },
      { type: "textarea", name: "description", label: "Descrizione", max: 4000, rows: 5 },
      { type: "images", name: "images", label: "Foto" },
      { type: "text", name: "specs.peso", label: "Peso", max: 120 },
      { type: "text", name: "specs.ingombro", label: "Ingombro (L × P × H)", max: 120 },
      { type: "text", name: "specs.caricoMax", label: "Carico max", max: 120 },
      { type: "text", name: "specs.materiale", label: "Materiale", max: 120 },
      { type: "badges", name: "badges", label: "Etichette" },
      { type: "checkbox", name: "hidden", label: "Nascosto (non visibile sul sito)" },
    ],
    row: (p, c) => {
      const sub = c.categories.flatMap((x) => x.subs).find((s) => s.id === p.sub);
      const price = p.priceOnRequest || p.price === null ? "Su richiesta" : formatPrice(p.price);
      return { title: p.name, meta: `${sub?.name ?? "—"} · ${price}${p.hidden ? " · Nascosto" : ""}`, image: p.images?.[0] ?? null, muted: p.hidden };
    },
  },
  {
    collection: "categories",
    title: "Categorie",
    singular: "categoria",
    empty: () => ({ name: "", short: "", slug: "", intro: "", subs: [] }),
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 120 },
      { type: "text", name: "short", label: "Nome breve (menù)", required: true, max: 40 },
      { type: "text", name: "slug", label: "Indirizzo (slug)", required: true, max: 80, slugFrom: "name" },
      { type: "textarea", name: "intro", label: "Introduzione", max: 600, rows: 3 },
      { type: "subs", name: "subs", label: "Sottocategorie" },
    ],
    row: (c) => ({ title: c.name, meta: (c.subs ?? []).map((s: Item) => s.name).join(" · ") || "Nessuna sottocategoria" }),
  },
  {
    collection: "lines",
    title: "Linee",
    singular: "linea",
    empty: () => ({ name: "", slug: "", image: null, product: null, alt: "", intro: "" }),
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 120 },
      { type: "text", name: "slug", label: "Indirizzo (slug)", required: true, max: 80, slugFrom: "name" },
      { type: "textarea", name: "intro", label: "Introduzione", max: 600, rows: 3 },
      { type: "image", name: "image", label: "Foto" },
      { type: "text", name: "alt", label: "Descrizione della foto", max: 200 },
      { type: "select", name: "product", label: "Prodotto rappresentativo", options: (c) => c.products.map((p) => ({ value: p.slug, label: p.name })) },
    ],
    row: (l, c) => ({ title: l.name, meta: `${c.products.filter((p) => p.line === l.id).length} prodotti`, image: l.image }),
  },
  {
    collection: "limited",
    title: "Limited Edition",
    singular: "macchinario Limited Edition",
    empty: () => ({ slug: "", status: "in-arrivo", pieces: 0, era: "", details: [] }),
    fields: [
      {
        type: "select",
        name: "slug",
        label: "Prodotto",
        required: true,
        options: (c, item) =>
          c.products.filter((p) => p.slug === item.slug || !c.limited.some((l) => l.slug === p.slug)).map((p) => ({ value: p.slug, label: p.name })),
      },
      { type: "select", name: "status", label: "Stato", required: true, options: () => Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })) },
      { type: "number", name: "pieces", label: "Pezzi della serie", required: true, min: 0, max: 100000 },
      { type: "text", name: "era", label: "Epoca", max: 80 },
      { type: "lines", name: "details", label: "Dettagli (uno per riga)" },
    ],
    row: (l, c) => {
      const p = c.products.find((x) => x.slug === l.slug);
      return { title: p?.name ?? l.slug, meta: `${STATUS_LABEL[l.status as keyof typeof STATUS_LABEL]} · ${l.pieces} pezzi`, image: p?.images[0] ?? null };
    },
  },
  {
    collection: "experienceCenters",
    title: "Experience center",
    singular: "experience center",
    empty: () => ({ name: "", city: "", province: "", soon: false }),
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 120 },
      { type: "text", name: "city", label: "Città", required: true, max: 80 },
      { type: "text", name: "province", label: "Provincia (sigla)", required: true, max: 4, upper: true },
      { type: "checkbox", name: "soon", label: "Prossima apertura" },
    ],
    row: (g) => ({ title: g.name, meta: `${g.city} (${g.province})${g.soon ? " · Prossima apertura" : ""}` }),
  },
  {
    collection: "partners",
    title: "Partner",
    singular: "partner",
    searchable: true,
    empty: () => ({ region: "", name: "", city: "", province: "" }),
    fields: [
      { type: "text", name: "name", label: "Nome", required: true, max: 120 },
      { type: "text", name: "region", label: "Regione", required: true, max: 60 },
      { type: "text", name: "city", label: "Città", required: true, max: 80 },
      { type: "text", name: "province", label: "Provincia (sigla)", required: true, max: 4, upper: true },
    ],
    row: (g) => ({ title: g.name, meta: `${g.region} · ${g.city} (${g.province})` }),
  },
  {
    collection: "realizations",
    title: "Realizzazioni",
    singular: "realizzazione",
    empty: () => ({ name: "", city: "", year: new Date().getFullYear(), image: null, machines: [] }),
    fields: [
      { type: "text", name: "name", label: "Palestra", required: true, max: 120 },
      { type: "text", name: "city", label: "Città", required: true, max: 80 },
      { type: "number", name: "year", label: "Anno", required: true, min: 1950, max: 2100 },
      { type: "image", name: "image", label: "Foto" },
      { type: "lines", name: "machines", label: "Macchinari installati (uno per riga)" },
    ],
    row: (r) => ({ title: r.name, meta: `${r.city} · ${r.year}`, image: r.image }),
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getPath = (obj: Item, path: string): any => path.split(".").reduce<Item | undefined>((o, k) => o?.[k], obj);

export function setPath(obj: Item, path: string, value: unknown): Item {
  const [head, ...rest] = path.split(".");
  if (!rest.length) return { ...obj, [head]: value };
  return { ...obj, [head]: setPath(obj[head] ?? {}, rest.join("."), value) };
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/×/g, "x")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
